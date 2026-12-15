# Mit Atlası

Gebelik öncesi, gebelik ve doğum sonrası inanışları inceleyen Türkçe, etkileşimli araştırma sitesi.

Node.js ile proje kökünden çalıştır:

```sh
node Site/sunucu.mjs
```

[http://localhost:4173](http://localhost:4173)

Site tarayıcıda çalışır. API, hesap, izleme ve kurulum bağımlılığı yoktur. Arama ve mini test yanıtları yalnızca sayfada işlenir. Veri kaynaklarını düzenledikten sonra site verisini yeniden oluştur:

```sh
node Site/veri-uret.mjs
```

Önceki proje veri kesiti ve kullanım sınırları [proje notunda](../GPT.md), ek tarama [araştırma notunda](../Taramalar/Site_Arastirma_Notu.md) belgelenir. Tarihsel kökeni bilinmeyen örneklere kesin köken atanmaz.

## Kapak

[Kapak illüstrasyonu](assets/kapak.jpg), yerleşik ImageGen ile bu proje için üretildi. İstem, düşünen gebe bir kadını Anadolu dokumalarından esinlenen motifler ve yazısız konuşma balonlarıyla, sarı, pembe ve mor serigrafi estetiğinde resmetmesini istedi.

Sunucusuz kullanım için [tek dosyalık sürümü](../Mit%20Atlası.html) tarayıcıda aç. Yeniden üretmek için `node Site/veri-uret.mjs --tek-dosya` komutunu çalıştır.

[Bebek çıkartması](assets/bebek.png), yerleşik ImageGen ile şeffaf arka planda üretildi. İstem:

> Create one adorable newborn baby sticker for a Turkish independent illustrated web zine about pregnancy myths, transparent background, square image, just a single full baby swaddled in a mint green and lilac blanket, asleep with a smile and tiny blush cheeks. Warm medium brown skin. Two tiny yellow four-point stars floating very close to the baby, entirely within silhouette margins. Friendly flat riso screenprint illustration, very bold deep plum outlines, a bit of paper print grain, cream sticker border around the artwork. Limited colors deep plum #281036, golden yellow #ffce3e, blush pink #ff82b8, mint #b4e4bf, lilac. Strong compact bubble-like shapes, readable at 55px, fully contained, centered with 10 percent whitespace all around. No text, no shadow, no background rectangle, true alpha.

**Görsel istemi**

> Create a square editorial hero illustration for a Turkish independent digital zine about myths and social pressure before, during and after pregnancy. No text, no words, no letters, no numbers, no watermark. Very bold maximalist screen-printed folk-pop poster, flat colored paper cut-outs with tactile risograph grain. A dignified adult pregnant woman in profile facing left with deep aubergine skin and thick flowing black hair, eyes looking thoughtfully forward, wearing a bright magenta blouse and brilliant periwinkle blue loose lower clothes, both hands resting naturally on her pregnant belly. Woman fills center, full head visible; cropped below hips. Surround with large pictograms: crescent, red tulips, cream eight-point stars, simple pale pink unlabeled speech bubbles and small dotted marks. Background is marigold yellow with alternating pink and cream checkerboard peeking at right and bottom; cropped oversized blue ornamental arcs, scarlet blooms and purple floral shapes at edges. Anatolian textile and vintage editorial illustration sensibility, asymmetrical and energetic, crisp shapes, deep aubergine outlines, graphically striking high contrast. Use a limited palette #ffcc35, #fff3d9, #241133, #fa4b94, #e72b32, #4445de. No written marks of any kind. Strong visual hierarchy with human subject commanding the image, avoid clutter over her silhouette.

[Mutlu bebek karesi](assets/bebek-mutlu.png), yerleşik ImageGen ile uyuyan çıkartmanın şeffaf arka planlı düzenlemesi olarak üretildi.

> Precise image edit of the supplied swaddled newborn baby sticker, for a two-frame website animation. Keep the canvas dimensions, transparent background, registration and cropping, exact silhouette, position and pose, tilting angle, hands, mint and lilac blanket, cream border, both yellow stars, colors, bold plum line art, and risograph grain identical to the reference. Change ONLY the baby's closed eyes and small mouth: both eyes open as two clearly visible big round joyful dark plum eyes with tiny white catchlights, looking straight toward us, and a much bigger open laughing smile, dark plum mouth with a tiny pink tongue and no teeth. Make eyes and smile easy to read even when displayed at 70px. Joyful awake baby, matching the same sleepy sticker pixel-for-pixel outside the face as closely as possible. No text and no additional elements. Keep true transparent alpha.

Mini test, 160 arşiv kartının tamamından sırayla tüketilen karışık bir deste kullanır. Her tur arşivden altı kart ve sunucunun o anda kontrol ettiği resmi sağlık rehberlerinden iki ek kart içerir. Canlı sorular önceden tanımlanmış konu ve açıklama kalıplarını, rehberin güncel metniyle eşleştirir. Sayfa erişilemezse veya gereken ifade doğrulanamazsa [önceden doğrulanmış ek sorular](../Veri/Mini_test_sorulari.tsv) devreye girer. Sunucusuz HTML bu ek havuzu kullanır. Oturumda yalnızca kart sırası tutulur. Yanıtlar ve puanlar kaydedilmez.
