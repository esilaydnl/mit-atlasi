const foodGuide = {
  name: 'NHS · Gebelikte gıda güvenliği',
  url: 'https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/'
};

const foods = [
  { id: 'L01', pattern: /^cooked shellfish\b/, statement: 'İyice pişmiş karides gebelikte yenebilir.' },
  { id: 'L02', pattern: /^raw (?:fish and raw )?shellfish\b/, statement: 'Çiğ istiridye gebelikte yenebilir.' },
  { id: 'L04', pattern: /^(?:any )?pasteurised (?:cows[’'] milk|milk)\b/, statement: 'Pastörize süt gebelikte içilebilir.' },
  { id: 'L05', pattern: /^raw or undercooked meat\b/, statement: 'Az pişmiş et gebelikte güvenli bir tercihtir.' },
  { id: 'L15', pattern: /^sushi made with raw fish\b/, statement: 'Çiğ balıklı suşi, önceden dondurulmuşsa gebelikte güvenli sayılır.', require: /previously frozen/ }
];

const guides = [
  {
    name: 'NHS · Gebelikte saç boyası',
    url: 'https://www.nhs.uk/best-start-in-life/pregnancy/using-hair-dye-in-pregnancy-is-it-safe/',
    cards: [
      { id: 'L11', evidence: /do a strand test first.{0,240}hair may react differently during pregnancy/, statement: 'Gebelikte saçın aynı boyaya farklı tepki verebilir.', correct: true, explanation: 'NHS, saçın gebelikte boyaya farklı tepki verebileceğini belirtiyor. Önce küçük bir tutamda denemek bu farkı görmeye yardımcı olabilir.' }
    ]
  },
  {
    name: 'NHS · Bebek banyosu',
    url: 'https://www.nhs.uk/best-start-in-life/baby/baby-basics/caring-for-your-baby/bathing-your-baby/',
    cards: [
      { id: 'L12', evidence: /you do not need to bathe your newborn every day/, statement: 'Yenidoğana her gün tam banyo yaptırmak şarttır.', correct: false, explanation: 'NHS her gün tam banyo gerekmediğini belirtir. Özellikle ilk haftalarda yüz, boyun, eller ve bez bölgesi ayrı ayrı temizlenebilir.' },
      { id: 'L13', evidence: /never leave your baby alone in the bath/, statement: 'Bebek küvetteyken bir an için bile yalnız bırakılmamalı.', correct: true, explanation: 'Rehber, banyo sırasında bebeğin yanında kalmayı öneriyor. Gerekenleri banyodan önce elinin altında hazırlayabilirsin.' }
    ]
  },
  {
    name: 'NHS · Doğum sonrası ilk günler',
    url: 'https://www.nhs.uk/pregnancy/labour-and-birth/early-days/',
    cards: [
      { id: 'L14', evidence: /some babies feed immediately after birth and others take a little longer/, statement: 'Bazı bebeklerin doğumdan sonra emmeye başlaması zaman alabilir.', correct: true, explanation: 'NHS, kimi bebeklerin doğumdan hemen sonra emmeye başladığını, kimilerinin biraz daha zamana ihtiyaç duyduğunu belirtiyor. İlk emzirmelerde sağlık ekibinden destek alınabilir.' }
    ]
  }
];

function plainText(html) {
  return html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:nbsp|#160);/gi, ' ')
    .replace(/&(?:rsquo|#8217|#39|apos);/gi, '’')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function readFoodQuestions(main) {
  const headings = [...main.matchAll(/<h([234])\b[^>]*>([\s\S]*?)<\/h\1>/gi)];
  return headings.flatMap((heading, index) => {
    const category = plainText(heading[2]);
    if (category !== 'safe to eat' && category !== 'foods to avoid') return [];
    const safe = category === 'safe to eat';
    const section = main.slice(heading.index + heading[0].length, headings[index + 1]?.index);
    const items = [...section.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(match => plainText(match[1]));
    return foods.flatMap(food => {
      if (!items.some(item => food.pattern.test(item) && (!food.require || food.require.test(item)))) return [];
      return [{
        id: food.id, statement: food.statement, correct: safe,
        explanation: safe
          ? 'NHS’nin açılışta kontrol edilen gıda rehberi, bu yiyeceği belirtilen biçimiyle güvenli seçenekler arasında gösteriyor.'
          : 'NHS’nin açılışta kontrol edilen gıda rehberi, bu yiyeceği gebelikte kaçınılması gerekenler arasında gösteriyor. Rehberde pişirme ve pastörizasyon gibi koşulların ayrıntılarını bulabilirsin.'
      }];
    });
  });
}

async function readGuide(guide, fetchPage) {
  const response = await fetchPage(guide.url, {
    redirect: 'error', signal: AbortSignal.timeout(3900),
    headers: { Accept: 'text/html', 'Cache-Control': 'no-cache' }
  });
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return [];
  const html = await response.text();
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if (!main) return [];
  const content = plainText(main);
  const checked = guide.cards ? guide.cards.filter(card => card.evidence.test(content)) : readFoodQuestions(main);
  return checked.map(({ id, statement, correct, explanation }) => ({
    id, statement, correct, explanation, recordId: '', sourceName: guide.name,
    sourceUrl: guide.url, live: true
  }));
}

export async function collectLiveQuestions(fetchPage = fetch) {
  const checks = await Promise.allSettled([foodGuide, ...guides].map(guide => readGuide(guide, fetchPage)));
  const distinct = new Map();
  for (const check of checks) {
    if (check.status === 'fulfilled') for (const item of check.value) distinct.set(item.id, item);
  }
  return [...distinct.values()];
}
