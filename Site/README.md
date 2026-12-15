# Mit Atlası sitesi

Gebelik öncesi, gebelik ve doğum sonrası inanışları inceleyen Türkçe, etkileşimli araştırma sitesi. Statik bir sitedir: API, hesap, izleme veya kurulum bağımlılığı yoktur. Arama ve mini test yanıtları yalnızca tarayıcıda işlenir, kaydedilmez.

`main` dalına yapılan her değişiklik [GitHub Actions](../.github/workflows/pages.yml) ile otomatik olarak https://esilaydnl.github.io/mit-atlasi/ adresine yayınlanır.

## Dosyalar

| Dosya | Görev |
| --- | --- |
| `index.html` | Sayfa yapısı |
| `stil.css` | Görünüm |
| `site.js` | Arşiv, filtreler, grafikler ve mini test |
| `veri.js` | `Veri/` klasöründen üretilen site verisi (elle düzenlenmez) |
| `veri-uret.mjs` | `veri.js` dosyasını yeniden üreten betik |
| `assets/` | Kapak ve bebek çıkartması görselleri |

## Veriyi güncellemek

`Veri/` klasöründeki tabloları düzenledikten sonra proje kökünde çalıştır (Node.js gerekir):

```sh
node Site/veri-uret.mjs
```

## Mini test

Her tur, 160 arşiv kartından sırayla seçilen altı soru ve [önceden doğrulanmış ek sorulardan](../Veri/Mini_test_sorulari.tsv) iki soru içerir. Oturumda yalnızca kart sırası tutulur.

## Görseller

Kapak illüstrasyonu ve bebek çıkartmaları bu proje için yapay zekâ görsel üreticisiyle hazırlandı.
