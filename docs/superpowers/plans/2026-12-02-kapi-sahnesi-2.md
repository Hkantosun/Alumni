# Ana Sayfa: Kapı Sahnesi, İkinci Tur

Tarih: 2 Aralık 2026. Önceki plan: `2026-12-02-kapi-sahnesi.md`.

## Sorunlar

| Yer | Sorun | Neden |
|---|---|---|
| Açılış | Kapı bulanık | Videonun ilk 6 saniyesi, düşük çözünürlüklü bir fotoğrafın büyütülmüş hali |
| Kapanış | Kapı kötü | Aynı bulanık karelerden biri, büyük boyda |
| Vizyon | Tuhaf | Kemer kenarı harfleri ikiye bölüyor; koyu örtü fotoğrafı karartıyor; kişiler kenarda kesik; 1080p kare çok büyütülmüş |

## Çözüm

1. **Açılış:** Beyazıt ana kapısı 3B modellenir (Apple SceneKit; yeni bağımlılık yok). Taş, kemer, kafes oyma, sütun, kule, demir kapı ve kitabe modeldir; yakında bulanıklaşmaz. Akşam ışığında çizilir; kemerin içinden gün ışığı gelir, arkada Beyazıt Kulesi silueti vardır.
2. **Kareler:** 80 kare. Masaüstü 2048×1152 (4096×2304'ten küçültülür), mobil 900×1500 (ayrı dikey kadraj). Son karelerde ışık fildişi zemine döner.
3. **Vizyon:** Metin ile fotoğraf ayrılır. Solda metin, sağda örtüsüz ve küçük bir kemer içinde gerçek kampüs karesi.
4. **Kapanış:** Aynı modelin yandan gece görünümü, lacivert zemine karışır.

## Sınırlar

- Kitabelerde eski yazı yoktur; yeşil panolarda geometrik desen kullanılır. Üst yazı gerçek kapıdaki gibi "T.C. İSTANBUL ÜNİVERSİTESİ".
- Model oranları video karesinden alındı; ölçülü rölöve değildir.
- Video ve `HERO_MODE = 'video'` yolu durur.

## Model kaynağı

`docs/gate-model/gate3d.swift` ve `docs/gate-model/post.py`. Yeniden çizim komutları dosya başındadır.
