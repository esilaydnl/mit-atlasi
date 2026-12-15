<div align="center">

<a href="https://esilaydnl.github.io/mit-atlasi/"><img src=".github/ekran/kapak.jpg" alt="Mit Atlası ana sayfası: Herkesin bir sözü var." width="100%"></a>

# ✿ Mit Atlası

**Gebelik öncesinden lohusalığa, kadınlara söylenen sözlerin dayanağını ve yükünü inceleyen etkileşimli bir araştırma arşivi.**

[![Siteyi aç](https://img.shields.io/badge/Siteyi_a%C3%A7-esilaydnl.github.io%2Fmit--atlasi-ff82b8?style=for-the-badge&labelColor=281036)](https://esilaydnl.github.io/mit-atlasi/)

[![Yayın](https://github.com/esilaydnl/mit-atlasi/actions/workflows/pages.yml/badge.svg)](https://github.com/esilaydnl/mit-atlasi/actions/workflows/pages.yml)
![160 mit](https://img.shields.io/badge/mit-160-ffce3e?labelColor=281036)
![152 kaynak](https://img.shields.io/badge/kaynak-152-b4e4bf?labelColor=281036)
[![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-4445de?labelColor=281036)](LICENSE)

</div>

## Neden?

Aileden gelen öğütler, ekranda dolaşan iddialar ve "iyi anne" beklentileri gebelik sürecinin her aşamasında kadınların karşısına çıkıyor. Mit Atlası bu sözleri tek tek ele alıyor ve her birinin bilimsel dayanağını, nereden geldiğini ve ruh sağlığı üzerindeki olası etkisini kaynaklarıyla birlikte gösteriyor.

| Dönem | Kayıt |
| :-- | --: |
| 🌱 Gebelik öncesi | 21 |
| 🤰 Gebelik | 80 |
| 👶 Doğum sonrası | 59 |
| **Toplam** | **160** |

## Sitede neler var?

<table>
<tr>
<td width="50%" valign="top">
<img src=".github/ekran/arsiv.jpg" alt="Mit arşivi kartları ve filtreler">
<h3>📚 Mit arşivi</h3>
160 iddiayı dönem, konu, aktarım kanalı ve kanıt durumuna göre filtrele. Her kart iddianın dayanağını, olası risklerini ve kaynaklarını açar.
</td>
<td width="50%" valign="top">
<img src=".github/ekran/ruh-sagligi.jpg" alt="Sözün yükü: üç dönemde ruh sağlığı">
<h3>💭 Sözün yükü</h3>
Damgalama, suçluluk ve yetişme baskısının üç dönemde ruh sağlığını nasıl etkilediğine dair araştırma bulguları.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src=".github/ekran/veri.jpg" alt="Sayıların izi: veri grafikleri">
<h3>📊 Sayıların izi</h3>
Arşivin dağılımı ve bir mitin gerçek kohort verisiyle nasıl sınandığını gösteren etkileşimli grafikler.
</td>
<td width="50%" valign="top">
<img src=".github/ekran/mini-test.jpg" alt="Mit mi, kanıt mı? mini bilgi testi">
<h3>🃏 Mit mi, kanıt mı?</h3>
Sekiz kartlık mini test: doğruysa sağa, yanlışsa sola kaydır. Yanıtlar hiçbir yere kaydedilmez.
</td>
</tr>
</table>

## Kanıt etiketleri

| Etiket | Anlamı |
| :-- | :-- |
| **Çelişiyor** | Karşı bulgu veya rehberle uyumsuzluk var |
| **Kısmen** | Daha dar bir bulguya dayanıyor |
| **Yetersiz kanıt** | Sınırlı veya dolaylı veri var |
| **Desteklenmiyor** | Sağlık iddiası değil, araştırmayla temellendirilemeyen bir annelik beklentisi |

## Veri seti

Bütün kayıtlar [**Mit Atlası 160 Mit.xlsx**](Veri/Mit%20Atlas%C4%B1%20160%20Mit.xlsx) dosyasında. Her satır bir iddiayı temsil eder. Kaynak bağlantıları, kaynak eşleşmeleri ve kod kitabı dosyanın içindedir.

## Proje yapısı

```
Site/
├── index.html   sitenin tamamı (tasarım, kod ve veri)
└── assets/      kapak ve çıkartma görselleri
Veri/
└── Mit Atlası 160 Mit.xlsx
```

Site hiçbir kurulum, hesap veya izleme aracı kullanmaz, her şey tarayıcıda çalışır. `main` dalına yapılan her değişiklik GitHub Actions ile otomatik olarak yayınlanır.

## Lisans

[MIT](LICENSE) © 2026 Esila Aydınlı
