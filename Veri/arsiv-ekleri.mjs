import { readFileSync } from 'node:fs';

function readTsv(filename) {
  const lines = readFileSync(new URL(filename, import.meta.url), 'utf8').replace(/[\r\n]+$/, '').split(/\r?\n/);
  const fields = lines.shift().split('\t');
  return lines.map((line, index) => {
    const cells = line.split('\t');
    if (cells.length !== fields.length) throw new Error(`${filename}:${index + 2} sütun sayısı yanlış`);
    return Object.fromEntries(fields.map((field, column) => [field, cells[column]]));
  });
}

export const expandedSources = readTsv('Genisletilmis_kaynaklar.tsv');

const directRisk = new Set([
  'M70', 'M73', 'M75', 'M76', 'M77', 'M78', 'M80', 'M84', 'M85', 'M87', 'M88', 'M101',
  'M138', 'M139', 'M140', 'M141', 'M146', 'M147', 'M148', 'M149', 'M153', 'M157'
]);
const unclearEvidence = new Set(['M61', 'M117', 'M118']);
const socialExpectation = new Set(['M102', 'M128', 'M151', 'M160']);
const culturalStudies = new Set(['M117', 'M118']);
const documentedInGuidance = new Set(['M61', 'M62', 'M67', 'M74', 'M82', 'M83', 'M103', 'M114', 'M123', 'M128', 'M129', 'M130', 'M131', 'M132', 'M133', 'M134', 'M137', 'M142', 'M143', 'M146', 'M150', 'M160']);

const psychologicalNotes = {
  M61: 'Cinsiyeti ilişkinin zamanına bağlamak, sonuca ilişkin sorumluluğu ebeveynlere yükleyebilir. Bu olası etki ölçülmedi.',
  M62: 'İlişki sıklığını katı bir kurala çevirmek, gebelik denemelerinde performans baskısı yaratabilir. Bu olası etki ölçülmedi.',
  M64: 'Uygulamanın verdiği tek bir güne odaklanmak, kaçırılan bir günün bütün döngüyü boşa çıkardığı endişesini yaratabilir. Bu olası etki ölçülmedi.',
  M91: 'Yüksek olasılık ile kesin tanı arasındaki farkı bilmek, sonuç sonrası seçenekleri değerlendirmeye yardımcı olabilir. Tek bir ifadenin kaygıya etkisi ölçülmedi.',
  M96: 'Kanamayı kesin kayıp olarak yorumlamak belirsizliği ve korkuyu artırabilir. Bu olası etki ölçülmedi.',
  M99: 'Gebelik şekerini tek bir yiyeceğe bağlamak suçluluk yaratabilir. Bu olası etki ölçülmedi.',
  M102: 'Hep mutlu olma beklentisi, kişinin kaygısını ifade etmesini zorlaştırabilir. Bu olası etki ölçülmedi.',
  M112: 'Doğumun nasıl sonuçlanacağının önceden kesinleştiği düşüncesi karar sürecindeki kaygıyı artırabilir. Bu olası etki ölçülmedi.',
  M118: 'Bir doğa olayını çocuğun geleceğine bağlamak, aile içinde davranış baskısı yaratabilir. Tez bu psikolojik etkiyi ölçmedi.',
  M122: 'Kaçırma şikâyetini kaçınılmaz görmek destek aramayı geciktirebilir. Bu olası etki ölçülmedi.',
  M123: 'Belirtilerin uzaması veya ağırlaşması ruh sağlığı desteği gerektirebilir. Kaynak klinik belirtileri tanımlar.',
  M124: 'Depresyonu yalnızca ilk haftayla ilişkilendirmek, daha sonra başlayan belirtilerin tanınmasını geciktirebilir. Bu olası etki ölçülmedi.',
  M125: 'Emzirmeyi sürdürmek ile ruh sağlığı desteği almak arasında seçim yapmak zorunda olduğu düşüncesi tedaviye başvuruyu güçleştirebilir. Bu olası etki ölçülmedi.',
  M126: 'Belirtilerin uykusuzluğa bağlanması acil desteği geciktirebilir. Kaynak acil klinik değerlendirme gereksinimini ele alır.',
  M128: 'İlk günden kusursuz emzirme beklentisi öz suçlamayı besleyebilir. Kaynak beceri edinme ve emzirme desteğini ele alır.',
  M129: 'Ağrının katlanılması gereken bir durum sayılması, annenin yardım istemesini geciktirebilir. Bu olası etki ölçülmedi.',
  M150: 'Bebeğin yakınlık ihtiyacına karşılık verme, duygusal bağın gelişimini destekleyebilir. Kaynak, bebeğin ihtiyacına duyarlı yanıtı ele alır.',
  M151: 'Ağlamayı ebeveynin başarısızlığına bağlamak utanç yaratabilir. Sağlık rehberi, aile desteğinin önemini vurgular.',
  M153: 'Yoğun ağlama ebeveynleri tükenmiş hissettirebilir. Rehber, bebeği güvenli bir yere bırakıp kısa mola vermeyi veya destek istemeyi önerir.',
  M159: 'Süren kâbuslar travma sonrası stres belirtisi olabilir. Bu klinik bilgi, tek tek doğum deneyimlerinden sonuç çıkarmaya yeterli değildir.',
  M160: 'Sabit bir takvim dayatmak iyileşme, isteksizlik veya ağrıyı konuşmayı zorlaştırabilir. Bu olası etki ölçülmedi.'
};

export const expandedRecords = readTsv('Genisletilmis_mitler.tsv').map(row => {
  const { mit_id: id, dönem, tema, kaynak_id: source, iddia, kısa_yanıt, açıklama, etiket } = row;
  const isCulturalStudy = culturalStudies.has(id);
  return {
    mit_id: id, dönem, tema, iddia, kısa_yanıt,
    tür: socialExpectation.has(id) ? 'Toplumsal beklenti' : 'Sağlık iddiası',
    risk: directRisk.has(id) ? 'Doğrudan' : 'Dolaylı',
    doğruluk: unclearEvidence.has(id) ? 'Yetersiz kanıt' : socialExpectation.has(id) ? 'Desteklenmiyor' : 'Çelişiyor',
    klinik_kaynak_id: isCulturalStudy ? '' : source,
    bağlam_kaynak_id: isCulturalStudy || documentedInGuidance.has(id) ? source : '',
    birincil_kaynak_id: source,
    kanallar: [etiket || 'Kanalı belirsiz'],
    kültürel_bağlam: isCulturalStudy
      ? 'Yerel araştırmada kaydedilen bir inanış. Bu kayıt, inanışın daha geniş bir topluluktaki yaygınlığını göstermez.'
      : documentedInGuidance.has(id)
        ? 'Sağlık rehberinde veya uzman değerlendirmesinde ele alınan bir iddia. Aktarım sıklığı ölçülmemiştir.'
        : 'İlgili sağlık bilgisinden hareketle formüle edilen bir iddia. Nerede veya ne sıklıkla yayıldığı doğrulanmadı.',
    kanıt_özeti: açıklama,
    okur_açıklaması: açıklama,
    psikolojik_bağlam: psychologicalNotes[id] || '',
    psikoloji_kaynak_id: '',
    anne_riski: '',
    bebek_riski: '',
    social: []
  };
});
