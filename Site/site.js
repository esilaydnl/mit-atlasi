import data from './veri.js';

const { records, sources, findings, questions } = data;
const get = selector => document.querySelector(selector);
const phases = ['Gebelik öncesi', 'Gebelik', 'Doğum sonrası'];
const labels = ['Çelişiyor', 'Kısmen', 'Yetersiz kanıt', 'Desteklenmiyor', 'Destekleniyor'];
const channels = ['Geleneksel', 'Sosyal medya', 'Gündelik söylem', 'Kanalı belirsiz'];
const sourceMap = new Map(sources.map(source => [source.kaynak_id, source]));
const recordMap = new Map(records.map(record => [record.mit_id, record]));
const archiveOrder = ['M35', 'M36', 'M38', 'M39', 'M01', 'M22', 'M30', 'M34', 'M47', 'M04', 'M24', 'M31'];
const ordered = [...archiveOrder.map(id => recordMap.get(id)), ...records.filter(record => !archiveOrder.includes(record.mit_id))];
const phaseCounts = phases.map(phase => records.filter(record => record.dönem === phase).length);
const textEscape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const normalize = value => String(value).toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i');
const formatted = new Intl.NumberFormat('tr-TR');
const percentage = new Intl.NumberFormat('tr-TR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const phaseIndex = phase => phases.indexOf(phase);
const listLimit = 9;
let visibleLimit = listLimit;
let lastRandom;

function tag(label, variant = '') {
  return '<span class="tag ' + variant + '">' + textEscape(label) + '</span>';
}

function sourceLinks(ids) {
  const entries = [...new Set((ids || '').split(';').filter(Boolean))].map(id => sourceMap.get(id)).filter(Boolean);
  if (!entries.length) return '';
  return '<ul class="sources">' + entries.map(source => '<li><a href="' + textEscape(source.url) +
    '" target="_blank" rel="noopener noreferrer">' + textEscape(source.kurum_yazar) + ' · ' +
    textEscape(source.başlık) + ' ↗</a><small>' + textEscape(source.tür) + ' · ' +
    textEscape(source.ilgili_konum) + '</small></li>').join('') + '</ul>';
}

function cardMarkup(record) {
  const index = phaseIndex(record.dönem);
  const glyphs = ['✷', '✿', '✸'];
  return `<li class="myth-card phase-${index}">
    <button class="card-action" type="button" data-myth="${record.mit_id}" aria-label="${textEscape(record.iddia + ' Kartı incele')}">
      <span class="card-top"><span class="card-meta">${textEscape(record.dönem)} / ${textEscape(record.tema)}</span><span class="glyph" aria-hidden="true">${glyphs[index]}</span></span>
      <span class="claim">“${textEscape(record.iddia)}”</span>
      <span class="card-foot"><span class="card-tags">${tag(record.doğruluk, 'verdict')} ${record.kanallar.map(channel => tag(channel)).join(' ')}</span><span class="arrow" aria-hidden="true">↗</span></span>
    </button></li>`;
}

function renderArchive() {
  const query = normalize(get('#arama').value.trim()).split(/\s+/).filter(Boolean);
  const phase = get('#donem').value;
  const topic = get('#konu').value;
  const channel = get('#kanal').value;
  const verdict = get('#kanit').value;
  const filtered = ordered.filter(record => {
    const searchable = normalize([record.mit_id, record.iddia, record.tema, record.kültürel_bağlam, record.dönem, record.kısa_yanıt, ...record.kanallar].join(' '));
    return (!phase || record.dönem === phase) && (!topic || record.tema === topic) && (!channel || record.kanallar.includes(channel)) &&
      (!verdict || record.doğruluk === verdict) && query.every(word => searchable.includes(word));
  });
  const visible = filtered.slice(0, visibleLimit);
  get('#sonuc').textContent = filtered.length
    ? filtered.length + ' kayıt' + (visible.length < filtered.length ? ' · İlk ' + visible.length + ' kayıt gösteriliyor' : '')
    : 'Eşleşen kayıt bulunamadı. Arama sözcüğünü veya filtreleri değiştirebilirsin.';
  get('#kartlar').innerHTML = visible.map(cardMarkup).join('');
  get('#daha').hidden = filtered.length <= visibleLimit;
}

function populate(select, choices) {
  for (const choice of choices) select.add(new Option(choice, choice));
}
populate(get('#donem'), phases);
populate(get('#konu'), [...new Set(records.map(record => record.tema))].sort((left, right) => left.localeCompare(right, 'tr')));
populate(get('#kanal'), channels);
populate(get('#kanit'), labels.filter(label => records.some(record => record.doğruluk === label)));
get('#filtreler').addEventListener('input', () => {
  visibleLimit = listLimit;
  renderArchive();
});
get('#filtreler').addEventListener('submit', event => event.preventDefault());
get('#filtreler').addEventListener('reset', () => {
  visibleLimit = listLimit;
  requestAnimationFrame(renderArchive);
});
get('#daha').addEventListener('click', () => {
  const firstNew = visibleLimit;
  visibleLimit += listLimit;
  renderArchive();
  get('#kartlar').querySelectorAll('button')[firstNew]?.focus({ preventScroll: true });
});
for (const [index, node] of [...document.querySelectorAll('[data-count-phase]')].entries()) {
  node.textContent = String(phaseCounts[index]);
}

const dialog = get('#mit-detay');
function openRecord(id) {
  const record = recordMap.get(id);
  const online = record.social.length
    ? '<h3>Çevrimiçi kayıtlar</h3><ul class="sources">' + record.social.map(match =>
      `<li><a href="${textEscape(match.url)}" target="_blank" rel="noopener noreferrer">Örneği aç ↗</a>
      <small>${textEscape([match.ilişki, match.tutum, match.erişim].join(' · '))}</small></li>`).join('') + '</ul>'
    : '';
  const impact = record.psikolojik_bağlam
    ? `<h3>Psikolojik bağlam</h3><p>${textEscape(record.psikolojik_bağlam)}</p>${sourceLinks(record.psikoloji_kaynak_id)}`
    : [record.anne_riski, record.bebek_riski].some(Boolean)
      ? `<h3>Olası etkiler</h3><p><strong>Anne.</strong> ${textEscape(record.anne_riski)}</p><p><strong>Bebek.</strong> ${textEscape(record.bebek_riski)}</p>`
      : '';
  const evidenceIds = record.klinik_kaynak_id || '';
  const primaryMatches = [evidenceIds, record.bağlam_kaynak_id].join(';').split(';')
    .some(sourceId => sourceMap.get(sourceId)?.url === record.birincil_kaynak_url);
  const primaryGuide = primaryMatches ? '' :
    `<ul class="sources"><li><a href="${textEscape(record.birincil_kaynak_url)}" target="_blank" rel="noopener noreferrer">İddia için seçilen kaynak ↗</a></li></ul>`;
  get('#detay-kod').textContent = record.mit_id + ' / ' + record.tür;
  get('#detay-icerik').innerHTML = `
    <h2 id="detay-baslik">“${textEscape(record.iddia)}”</h2>
    <div class="detail-tags">${tag(record.dönem)} ${record.kanallar.map(channel => tag(channel)).join(' ')}</div>
    <section class="evidence-box" aria-labelledby="kanit-baslik">
      <div class="evidence-top"><h3 id="kanit-baslik"><span aria-hidden="true">✦</span> Kanıt ne diyor?</h3>${tag(record.doğruluk, 'verdict')}</div>
      <p class="evidence-answer">${textEscape(record.kısa_yanıt)}</p>
      <p class="evidence-explanation">${textEscape(record.okur_açıklaması)}</p>
      ${primaryGuide}
      ${sourceLinks(evidenceIds)}
    </section>
    <h3>Nasıl aktarılıyor?</h3><p>${textEscape(record.kültürel_bağlam)}</p>
    ${sourceLinks(record.bağlam_kaynak_id)}
    ${online}
    <p class="small">Olası zarar yolu · ${textEscape(record.risk)}</p>
    ${impact}`;
  dialog.showModal();
  dialog.scrollTop = 0;
}

get('#rastgele').addEventListener('click', () => {
  const alternatives = records.filter(record => record.mit_id !== lastRandom);
  lastRandom = alternatives[Math.floor(Math.random() * alternatives.length)].mit_id;
  openRecord(lastRandom);
});
document.addEventListener('click', event => {
  const card = event.target.closest('[data-myth]');
  const phaseLink = event.target.closest('[data-phase]');
  if (card) openRecord(card.dataset.myth);
  if (phaseLink) {
    for (const selector of ['#arama', '#konu', '#kanal', '#kanit']) get(selector).value = '';
    get('#donem').value = phaseLink.dataset.phase;
    visibleLimit = listLimit;
    renderArchive();
  }
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const mindStudies = [
  {
    pressure: 'Damgalama ve suçluluk',
    phrase: '“Biraz rahatlasan olur.”',
    detail: 'Gebelik oluşmadığında sorumluluğun kadına yüklenmesi, zaten zor olan bir sürece suçluluk ekleyebilir. Türkiye’deki 121 kişilik kesitsel araştırmada infertilite damgası ve daha yüksek depresyon puanları birlikte görüldü.',
    limit: 'Araştırma damgalama deneyimini ölçtü. Tek bir sözün etkisini veya nedenselliği ölçmedi.',
    ids: 'E13;E01'
  },
  {
    pressure: 'Yanlış yapma korkusu',
    phrase: '“Aşerdiğini yemezsen izi kalır.”',
    detail: 'Türkiye’deki bir araştırmada gebeliğe ilişkin inanışların daha güçlü olması, daha düşük gebelik uyumu ve yaşam kalitesiyle ilişkiliydi. İsveç’teki çalışmada çevrimiçi kaynaklara dayanma, aynı dönemde ölçülen gebelik kaygısıyla ilişkiliydi.',
    limit: 'İki dalgalı araştırmada çevrimiçi bilgiye dayanma daha sonraki kaygı değişimini öngörmedi. Alıntıdaki inanışın etkisi doğrudan ölçülmedi.',
    ids: 'P01;P03'
  },
  {
    pressure: 'Yetersizlik ve yetişme baskısı',
    phrase: '“İyi anne hemen bağ kurar.”',
    detail: 'NHS, bebeğe bağlanmanın zaman alabileceğini belirtiyor. Bebek beslenmesi üzerine bir derlemede suçluluk ve utanç, kendini kötü bir anne olarak görme ve daha zayıf ruh sağlığıyla ilişkiliydi. Ayrıca 193 anneyle yapılan çevrimiçi deney, beden odaklı kısa videolara verilen ilk tepkileri inceledi.',
    limit: 'Beslenme derlemesi, bağ kurma sözünün etkisini ölçmedi. Video deneyi uzun vadeli bir ruh sağlığı sonucu sunmuyor.',
    ids: 'E10;E12;E17'
  }
];
get('#psikoloji-sec').innerHTML = phases.map((phase, index) =>
  `<button type="button" data-mind="${index}" aria-pressed="false">${phase}</button>`).join('');
function renderMind(index) {
  get('#psikoloji-sec').querySelectorAll('button').forEach((button, current) => button.setAttribute('aria-pressed', String(index === current)));
  const study = mindStudies[index];
  get('#psikoloji-panel').innerHTML = `
    <div class="quote phase-${index}"><p class="eyebrow">${study.pressure}</p><blockquote>${study.phrase}</blockquote></div>
    <div class="mind-evidence"><h3>Araştırmalar ne buldu?</h3><p>${study.detail}</p><p class="small">${study.limit}</p>${sourceLinks(study.ids)}</div>`;
}
get('#psikoloji-sec').addEventListener('click', event => {
  const button = event.target.closest('[data-mind]');
  if (button) renderMind(Number(button.dataset.mind));
});

get('#dagilim').innerHTML = phases.map((phase, index) => `
  <a class="coverage-row" href="#arsiv" data-phase="${phase}">
    <span>${phase}</span><strong>${phaseCounts[index]}</strong>
    <span class="track" aria-hidden="true"><span class="phase-${index}" style="width:${100 * phaseCounts[index] / Math.max(...phaseCounts)}%"></span></span>
  </a>`).join('') + `<p class="small">${records.length} seçilmiş kayıt. Sayılar toplumda görülme sıklığını göstermez.</p>`;

const chartOptions = {
  composition: { ids: ['B01', 'B02'], explanation: 'Şiddetli bulantı grubundaki kız fetüs oranı biraz daha yüksek. Bu oran kişiye özgü güvenilir bir cinsiyet tahmini sağlamaz.' },
  severity: { ids: ['B03', 'B04'], explanation: 'Bu görünümde payda her cinsiyetteki tekil gebelik sayısıdır. Şiddetli bulantının her grupta ne kadar sık görüldüğünü gösterir.' }
};
function renderChart(key) {
  const chart = chartOptions[key];
  get('#jecs-sec').querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.chart === key)));
  get('#jecs-grafik').innerHTML = chart.ids.map(id => {
    const row = findings.find(finding => finding.bulgu_id === id);
    const fraction = Number(row.sayı) / Number(row.payda);
    return `<div class="chart-row"><span>${textEscape(row.ölçüm)}</span><strong>${percentage.format(fraction)}</strong>
      <div class="track" aria-hidden="true"><span style="width:${fraction * 100}%"></span></div>
      <small>${formatted.format(row.sayı)} / ${formatted.format(row.payda)} tekil gebelik</small></div>`;
  }).join('') + '<p class="small">' + chart.explanation + '</p>';
}
get('#jecs-sec').addEventListener('click', event => {
  const button = event.target.closest('[data-chart]');
  if (button) renderChart(button.dataset.chart);
});

const roundSize = 8;
const quizHost = get('#test-icerik');
const quizBaby = get('#test-bebek');
const soundToggle = get('#test-ses');
const QuizAudioContext = window.AudioContext || window.webkitAudioContext;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const milestones = [3, 6, roundSize];
const rotationKey = 'mit-atlasi-test-sirasi-v3';
const archiveBank = questions.filter(item => item.recordId);
const backupQuestions = questions.filter(item => !item.recordId);
let quiz = [];
let archiveQueue = [];
let extraHistory = new Set();
let preparing = false;
try {
  const saved = JSON.parse(sessionStorage.getItem(rotationKey) || 'null');
  const byId = new Map(archiveBank.map(item => [item.id, item]));
  if (Array.isArray(saved?.archive)) archiveQueue = [...new Set(saved.archive)].map(id => byId.get(id)).filter(Boolean);
  if (Array.isArray(saved?.extra)) extraHistory = new Set(saved.extra.filter(id => typeof id === 'string'));
} catch {
  // The in-memory rotation also works when storage is unavailable.
}
let questionIndex = 0;
let score = 0;
let selection = null;
let drag = null;
let quizAudio;
let soundEnabled = Boolean(QuizAudioContext);
soundToggle.hidden = !QuizAudioContext;
soundToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  soundToggle.firstElementChild.textContent = soundEnabled ? '♪ Ses açık' : '♪ Ses kapalı';
});

function focusQuiz(selector) {
  const target = quizHost.querySelector(selector);
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}

function shuffled(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function drawArchive(previous, count) {
  const picked = archiveQueue.splice(0, count);
  if (picked.length < count) {
    const pickedIds = new Set(picked.map(item => item.id));
    const replenished = shuffled(archiveBank.filter(item => !pickedIds.has(item.id)));
    archiveQueue.push(...replenished.filter(item => !previous.has(item.id)), ...replenished.filter(item => previous.has(item.id)));
    picked.push(...archiveQueue.splice(0, count - picked.length));
  }
  return picked;
}

function drawExtras(live, previous, count) {
  const available = shuffled(live);
  const backup = shuffled(backupQuestions);
  const newToVisitor = item => !extraHistory.has(item.id);
  const usedBefore = item => extraHistory.has(item.id) && !previous.has(item.id);
  const next = [
    ...available.filter(newToVisitor), ...available.filter(usedBefore),
    ...backup.filter(newToVisitor), ...backup.filter(usedBefore),
    ...available.filter(item => previous.has(item.id)), ...backup.filter(item => previous.has(item.id))
  ].slice(0, count);
  next.forEach(item => extraHistory.add(item.id));
  return next;
}

async function readLiveExtras() {
  if (!['http:', 'https:'].includes(location.protocol)) return [];
  try {
    const response = await fetch('/api/canli-test', { cache: 'no-store', signal: AbortSignal.timeout(4900) });
    if (response.ok) {
      const result = await response.json();
      if (Array.isArray(result.questions)) return result.questions;
    }
  } catch {
    // Verified offline cards keep the quiz playable if a guide is unreachable.
  }
  return [];
}

async function startRound(moveFocus = false) {
  if (preparing) return;
  preparing = true;
  quizBaby.classList.remove('is-happy', 'is-milestone');
  quizHost.setAttribute('aria-busy', 'true');
  quizHost.innerHTML = '<div class="quiz-start" role="status"><h3>Yeni tur hazırlanıyor…</h3><p>Güncel sağlık rehberlerine bakılıyor.</p></div>';
  const live = await readLiveExtras();
  const previous = new Set(quiz.map(item => item.id));
  quiz = drawArchive(previous, roundSize - 2);
  for (const extra of drawExtras(live, previous, 2)) {
    quiz.splice(Math.floor(Math.random() * (quiz.length + 1)), 0, extra);
  }
  questionIndex = 0;
  score = 0;
  selection = null;
  try {
    sessionStorage.setItem(rotationKey, JSON.stringify({ archive: archiveQueue.map(item => item.id), extra: [...extraHistory] }));
  } catch {
    // No answers or scores are stored.
  }
  preparing = false;
  quizHost.removeAttribute('aria-busy');
  renderQuiz();
  if (moveFocus && location.hash === '#test') focusQuiz('.is-playable');
}

function burstConfetti() {
  if (reducedMotion.matches) return;
  const burst = document.createElement('div');
  const colors = ['#ffce3e', '#ef3c86', '#4637bc', '#b4e4bf', '#281036', '#fff4dd'];
  burst.className = 'quiz-confetti';
  burst.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < 96; index += 1) {
    const piece = document.createElement('i');
    const direction = index % 2 ? 1 : -1;
    piece.style.setProperty('--launch', direction * (12 + Math.random() * 52) + 'vw');
    piece.style.setProperty('--rise', -(16 + Math.random() * 36) + 'vh');
    piece.style.setProperty('--twist', direction * (180 + Math.random() * 520) + 'deg');
    piece.style.setProperty('--fall-time', (1.3 + Math.random() * .85) + 's');
    piece.style.setProperty('--confetti-color', colors[index % colors.length]);
    burst.append(piece);
  }
  document.body.append(burst);
  setTimeout(() => burst.remove(), 2300);
}

async function playHappySound(delay) {
  if (!soundEnabled) return;
  try {
    quizAudio ??= new QuizAudioContext();
    if (quizAudio.state === 'suspended') await quizAudio.resume();
    if (!soundEnabled || quizAudio.state !== 'running') return;
    const start = quizAudio.currentTime + delay;
    for (const [at, pitch, endPitch] of [[0, 510, 630], [.085, 630, 760], [.175, 750, 680]]) {
      const voice = quizAudio.createOscillator();
      const volume = quizAudio.createGain();
      const time = start + at;
      voice.type = 'sine';
      voice.frequency.setValueAtTime(pitch, time);
      voice.frequency.linearRampToValueAtTime(endPitch, time + .095);
      volume.gain.setValueAtTime(.001, time);
      volume.gain.exponentialRampToValueAtTime(.085, time + .018);
      volume.gain.exponentialRampToValueAtTime(.001, time + .118);
      voice.connect(volume);
      volume.connect(quizAudio.destination);
      voice.onended = () => { voice.disconnect(); volume.disconnect(); };
      voice.start(time);
      voice.stop(time + .12);
    }
  } catch {
    // The visual response is independent of browser audio availability.
  }
}

function renderQuiz() {
  if (!quiz.length) {
    quizHost.innerHTML = `<div class="quiz-start"><span class="quiz-start-mark" aria-hidden="true">✿</span>
      <h3>Bu turda hangi kartlar gelecek?</h3>
      <p>Arşivden ve kaynaklı ek sorulardan sekiz kart çek.</p>
      <button class="button primary" type="button" data-quiz="start">Testi başlat <span aria-hidden="true">→</span></button></div>`;
    return;
  }
  if (questionIndex === quiz.length) {
    quizBaby.classList.remove('is-happy', 'is-milestone');
    quizHost.innerHTML = `<div class="quiz-result"><h3 tabindex="-1">${score === roundSize ? '✦ Tam puan!' : 'Test tamamlandı.'}</h3>
      <p class="score">${score} <span>/ ${quiz.length}</span></p>
      <p>Doğru cevap sayın</p>
      <div class="quiz-actions"><button type="button" class="button primary" data-quiz="restart">Yeni kartlarla tekrar oyna ↻</button><a href="#arsiv">Arşive git ↗</a></div></div>`;
    return;
  }
  const item = quiz[questionIndex];
  const answered = selection !== null;
  const hit = answered && selection === item.correct;
  const milestone = hit && milestones.includes(score);
  quizBaby.classList.toggle('is-happy', hit);
  quizBaby.classList.toggle('is-milestone', milestone);
  const answer = item.correct ? 'doğru' : 'yanlış';
  const record = recordMap.get(item.recordId);
  const sourceControl = record
    ? `<button type="button" class="${hit ? 'text-button' : 'button secondary'}" data-myth="${record.mit_id}">${hit ? 'Açıklamayı ve kaynakları aç' : 'Arşivdeki kartı aç'} ↗</button>`
    : `<a class="text-button" href="${textEscape(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">${textEscape(item.sourceName)} ↗</a>`;
  quizHost.innerHTML = `<div class="quiz-meta">
    <span>Kart ${questionIndex + 1} / ${quiz.length}</span>
    <span class="quiz-tally" aria-label="${score} doğru cevap"><span aria-hidden="true">✦</span> ${score} doğru</span>
  </div>
  <progress max="${quiz.length}" value="${questionIndex + Number(answered)}" aria-label="Tamamlanan kart"></progress>
  <div class="swipe-stage${answered ? '' : ' dealt'}">
    <article class="swipe-card${answered ? (hit ? ' is-correct' : ' is-wrong') : ' is-playable'}"
      ${answered ? '' : 'tabindex="0" aria-describedby="test-tarif"'} aria-labelledby="quiz-statement">
      <div class="swipe-card-top"><span>${textEscape(record?.tema || (item.live ? 'Canlı rehberden' : 'Arşiv dışı soru'))}</span><span class="swipe-flower" aria-hidden="true">✿</span></div>
      <h3 id="quiz-statement">${textEscape(item.statement)}</h3>
      ${answered ? `<span class="swipe-verdict">${item.correct ? '✓ Doğru' : '× Yanlış'}</span>` : '<span class="swipe-preview" aria-hidden="true"></span><span class="swipe-grip" aria-hidden="true">•••</span>'}
    </article>
  </div>
  ${answered ? `<div class="feedback" role="status">
      <div class="feedback-copy">
        <strong>${hit ? 'Doğru bildin!' : 'Bu cümle ' + answer + '.'}</strong>
        ${milestone ? `<span class="quiz-celebration${score === roundSize ? ' quiz-celebration--perfect' : ''}">${score === roundSize ? '✦ Tam puan' : '✦ ' + score + ' doğru!'}</span>` : ''}
        <p>${textEscape(item.explanation)}</p>
      </div>
    </div>
    <div class="quiz-actions"><button type="button" class="button primary" data-quiz="next">${questionIndex + 1 === quiz.length ? 'Sonucu gör' : 'Sonraki kart'} <span aria-hidden="true">→</span></button>
    ${sourceControl}</div>`
    : `<div class="swipe-controls" aria-label="Kartı yanıtla">
      <button type="button" class="swipe-choice choose-left" data-swipe="left"><span aria-hidden="true">←</span> Yanlış</button>
      <button type="button" class="swipe-choice choose-right" data-swipe="right">Doğru <span aria-hidden="true">→</span></button>
    </div>`}`;
}

async function submitAnswer(direction) {
  if (preparing || selection !== null || questionIndex >= quiz.length) return;
  selection = direction === 'right';
  const hit = selection === quiz[questionIndex].correct;
  score += Number(hit);
  if (hit) playHappySound(reducedMotion.matches ? .01 : .21);
  const card = quizHost.querySelector('.is-playable');
  const startTransform = getComputedStyle(card).transform;
  card.classList.remove('is-playable');
  quizHost.querySelectorAll('[data-swipe]').forEach(button => { button.disabled = true; });
  if (!reducedMotion.matches) {
    const travel = direction === 'right' ? 1 : -1;
    const animation = card.animate([
      { transform: startTransform, opacity: 1 },
      { transform: `translateX(${travel * 75}%) rotate(${travel * 14}deg)`, opacity: 0 }
    ], { duration: 210, easing: 'ease-in', fill: 'forwards' });
    await animation.finished.catch(() => {});
  }
  renderQuiz();
  focusQuiz('[data-quiz="next"]');
  if (score === roundSize) burstConfetti();
}

quizHost.addEventListener('click', event => {
  const swipe = event.target.closest('[data-swipe]');
  if (swipe) {
    submitAnswer(swipe.dataset.swipe);
    return;
  }
  const control = event.target.closest('[data-quiz]');
  if (!control) return;
  if (control.dataset.quiz === 'restart' || control.dataset.quiz === 'start') {
    startRound(true);
    return;
  }
  if (control.dataset.quiz === 'next') {
    questionIndex += 1;
    selection = null;
    renderQuiz();
  }
  focusQuiz(quizHost.querySelector('.is-playable') ? '.is-playable' : '.quiz-result h3');
});

get('.nav-quiz').addEventListener('click', () => {
  if (!quiz.length || questionIndex === quiz.length) startRound();
});

quizHost.addEventListener('keydown', event => {
  if (preparing || selection !== null || questionIndex >= quiz.length || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  submitAnswer(event.key === 'ArrowRight' ? 'right' : 'left');
});

quizHost.addEventListener('pointerdown', event => {
  const card = event.target.closest('.is-playable');
  if (!card || drag || !event.isPrimary || event.button !== 0 || selection !== null) return;
  drag = {
    card,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    threshold: Math.min(85, Math.max(48, card.clientWidth * .2))
  };
  card.classList.add('is-dragging');
  card.setPointerCapture(event.pointerId);
});

quizHost.addEventListener('pointermove', event => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  const offset = event.clientX - drag.startX;
  const clamped = Math.max(-230, Math.min(230, offset));
  const preview = drag.card.querySelector('.swipe-preview');
  drag.card.style.setProperty('--swipe-x', reducedMotion.matches ? '0px' : clamped + 'px');
  drag.card.style.setProperty('--swipe-angle', reducedMotion.matches ? '0deg' : clamped / 17 + 'deg');
  drag.card.dataset.direction = offset >= 0 ? 'right' : 'left';
  preview.textContent = offset >= 0 ? '✓ Doğru' : '× Yanlış';
  preview.style.opacity = Math.min(1, Math.max(0, (Math.abs(offset) - 14) / 42));
});

function finishDrag(event, maySubmit) {
  if (!drag || drag.pointerId !== event.pointerId) return;
  const { card, startX, startY, threshold } = drag;
  drag = null;
  card.classList.remove('is-dragging');
  const x = event.clientX - startX;
  const y = event.clientY - startY;
  if (maySubmit && Math.abs(x) >= threshold && Math.abs(x) > Math.abs(y)) {
    submitAnswer(x > 0 ? 'right' : 'left');
    return;
  }
  card.style.removeProperty('--swipe-x');
  card.style.removeProperty('--swipe-angle');
  card.querySelector('.swipe-preview').style.opacity = '0';
}

quizHost.addEventListener('pointerup', event => finishDrag(event, true));
quizHost.addEventListener('pointercancel', event => finishDrag(event, false));
quizHost.addEventListener('lostpointercapture', event => finishDrag(event, false));

for (const sticker of document.querySelectorAll('.baby-sticker')) {
  const section = sticker.closest('section');
  section.addEventListener('pointermove', event => {
    if (reducedMotion.matches || event.pointerType !== 'mouse') return;
    const { left, top, width, height } = section.getBoundingClientRect();
    const x = ((event.clientX - left) / width - .5) * 24;
    const y = ((event.clientY - top) / height - .5) * 20;
    sticker.style.setProperty('--baby-x', x.toFixed(1) + 'px');
    sticker.style.setProperty('--baby-y', y.toFixed(1) + 'px');
    sticker.style.setProperty('--baby-tilt', (x / 2).toFixed(1) + 'deg');
  });
  section.addEventListener('pointerleave', () => {
    sticker.style.removeProperty('--baby-x');
    sticker.style.removeProperty('--baby-y');
    sticker.style.removeProperty('--baby-tilt');
  });
}

const sourceIndex = get('#kaynaklar');
sourceIndex.innerHTML = sources.map(source => `
  <li><a href="${textEscape(source.url)}" target="_blank" rel="noopener noreferrer">${textEscape(source.kurum_yazar + ' · ' + source.başlık)} ↗</a>
  <small>${textEscape(source.tür + ' · ' + source.ilgili_konum)}</small></li>`).join('');
get('#kaynak-sayisi').textContent = '(' + sources.length + ')';
renderArchive();
renderMind(0);
renderChart('composition');
if (location.hash === '#test') startRound();
else renderQuiz();
