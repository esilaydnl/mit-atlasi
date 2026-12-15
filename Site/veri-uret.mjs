import { readFileSync, writeFileSync } from 'node:fs';
import { expandedRecords, expandedSources } from '../Veri/arsiv-ekleri.mjs';

function read(relativePath, separator = ',') {
  const content = readFileSync(new URL(relativePath, import.meta.url), 'utf8').replace(/[\r\n]+$/, '');
  const parse = separator === '\t'
    ? line => line.split('\t')
    : line => [...line.matchAll(/(?:^|,)"((?:[^"]|"")*)"/g)].map(match => match[1].replaceAll('""', '"'));
  const [header, ...records] = content.split(/\r?\n/).map(parse);
  return records.map(record => {
    if (record.length !== header.length) throw new Error(relativePath + ' alan sayısı: ' + record[0]);
    return Object.fromEntries(header.map((column, index) => [column, record[index]]));
  });
}

const sources = [...read('../Veri/Kaynaklar.csv'), ...read('../Veri/Ek_kaynaklar.tsv', '\t'), ...expandedSources];
const sourceById = new Map(sources.map(source => [source.kaynak_id, source]));
const primaryById = new Map(read('../Veri/Birincil_kaynaklar.tsv', '\t').map(row => [row.mit_id, row.url]));
const matches = read('../Veri/Sosyal_eslesme.csv');
const extra = read('../Veri/Ek_mitler.tsv', '\t');
const explanations = read('../Veri/Site_kanit_anlatimi.tsv', '\t');
const explanationById = new Map(explanations.map(row => [row.mit_id, row]));
const folktales = ['M01', 'M02', 'M04', 'M11', 'M12', 'M13', 'M18'];
const everyday = ['M05', 'M06', 'M08', 'M09', 'M16', 'M19', 'M20'];
const original = read('../Veri/Mitler.csv').map(record => {
  const social = matches.filter(match => match.mit_id === record.mit_id);
  const channels = [
    ...(folktales.includes(record.mit_id) ? ['Geleneksel'] : []),
    ...(social.some(match => !match.erişim.includes('sosyal ağ dışı')) ? ['Sosyal medya'] : []),
    ...(everyday.includes(record.mit_id) ? ['Gündelik söylem'] : [])
  ];
  return {
    ...record,
    dönem: 'Gebelik',
    tür: 'Sağlık iddiası',
    bağlam_kaynak_id: record.kültür_kaynak_id,
    kanallar: channels.length ? channels : ['Kanalı belirsiz'],
    social
  };
});
const baseRecords = [...original, ...extra.map(record => ({ ...record, kanallar: [record.kanal], social: [] }))];
const continuedRecords = baseRecords.map(record => {
  const explanation = explanationById.get(record.mit_id);
  if (!explanation?.kısa_yanıt || !explanation.açıklama) throw new Error('Site açıklaması eksik: ' + record.mit_id);
  return { ...record, kısa_yanıt: explanation.kısa_yanıt, okur_açıklaması: explanation.açıklama };
});
if (explanations.length !== baseRecords.length || explanationById.size !== baseRecords.length) {
  throw new Error('Site açıklamalarında fazla veya yinelenen kayıt var.');
}
const records = [...continuedRecords, ...expandedRecords].map(record => ({
  ...record,
  birincil_kaynak_url: primaryById.get(record.mit_id) ?? sourceById.get(record.birincil_kaynak_id)?.url
}));
if (sourceById.size !== sources.length) throw new Error('Yinelenen kaynak numarası.');
for (const record of records) {
  if (!record.birincil_kaynak_url?.startsWith('https://')) throw new Error('Ana kaynak eksik: ' + record.mit_id);
  for (const key of ['klinik_kaynak_id', 'bağlam_kaynak_id', 'psikoloji_kaynak_id']) {
    for (const id of (record[key] || '').split(';').filter(Boolean)) {
      if (!sourceById.has(id)) throw new Error('Eksik kaynak: ' + id);
    }
  }
}
const findings = read('../Veri/Toplu_bulgular.csv');
const recordIds = new Set(records.map(record => record.mit_id));
if (recordIds.size !== records.length) throw new Error('Yinelenen mit numarası.');
const questions = read('../Veri/Mini_test_sorulari.tsv', '\t').map(row => {
  const id = row.id;
  if (!row.ifade || !row.açıklama || !['evet', 'hayır'].includes(row.doğru)) throw new Error('Eksik test sorusu: ' + id);
  if (row.mit_id && !recordIds.has(row.mit_id)) throw new Error('Test sorusunun arşiv kartı bulunamadı: ' + id);
  if (!row.mit_id && (!row.kaynak_adı || !row.url.startsWith('https://'))) throw new Error('Ek sorunun kaynağı eksik: ' + id);
  return { id, recordId: row.mit_id, statement: row.ifade, explanation: row.açıklama, correct: row.doğru === 'evet', sourceName: row.kaynak_adı, sourceUrl: row.url };
});
const featuredRecords = new Set(questions.map(question => question.recordId));
for (const [index, record] of expandedRecords.entries()) {
  if (featuredRecords.has(record.mit_id)) continue;
  const correct = index % 2 === 1;
  const statement = correct ? record.kısa_yanıt : record.iddia;
  questions.push({
    id: 'Q-' + record.mit_id, recordId: record.mit_id, statement,
    explanation: record.okur_açıklaması, correct, sourceName: '', sourceUrl: ''
  });
  featuredRecords.add(record.mit_id);
}
if (new Set(questions.map(question => question.id)).size !== questions.length) throw new Error('Yinelenen test sorusu numarası.');
if (questions.filter(question => question.recordId).length !== records.length) throw new Error('Bir mite birden fazla arşiv sorusu bağlı.');
for (const id of recordIds) {
  if (!featuredRecords.has(id)) throw new Error('Arşiv kartının test sorusu eksik: ' + id);
}
const siteData = { records, sources, findings, questions };
writeFileSync(new URL('./veri.js', import.meta.url), 'export default ' + JSON.stringify(siteData) + '\n');

if (process.argv.includes('--tek-dosya')) {
  const readAsset = name => readFileSync(new URL(name, import.meta.url));
  const embeddedData = JSON.stringify(siteData).replaceAll('<', '\\u003c');
  const baby = 'data:image/png;base64,' + readAsset('./assets/bebek.png').toString('base64');
  const happyBaby = 'data:image/png;base64,' + readAsset('./assets/bebek-mutlu.png').toString('base64');
  const script = readAsset('./site.js').toString()
    .replace("import data from './veri.js';", () => 'const data = ' + embeddedData + ';');
  const cover = 'data:image/jpeg;base64,' + readAsset('./assets/kapak.jpg').toString('base64');
  const icon = 'data:image/png;base64,' + readAsset('./assets/atlas.png').toString('base64');
  const page = readAsset('./index.html').toString()
    .replace('<link rel="stylesheet" href="stil.css">', () => '<style>' + readAsset('./stil.css') + '</style>')
    .replace('<script type="module" src="site.js"></script>', '')
    .replace('assets/kapak.jpg', () => cover)
    .replace('assets/atlas.png', () => icon)
    .replaceAll('assets/bebek.png', () => baby)
    .replace('assets/bebek-mutlu.png', () => happyBaby)
    .replace('</body>', () => '<script>' + script + '</script>\n</body>');
  writeFileSync(new URL('../Mit Atlası.html', import.meta.url), page);
}
