# panel.kbchrono.com — Bedenler + yeni kategoriler (Antigravity'e verilecek prompt)

> Aşağıdaki bloğu olduğu gibi panel projesinin Antigravity'sine yapıştırın.
> Veritabanında yeni kolon GEREKMEZ: bedenler ürünün mevcut `translations.metadata` alanına yazılır.

---

```
Mevcut panel.kbchrono.com ürün ekleme/düzenleme formuna iki şey ekle. Önce projenin yapısını incele
(form bileşeni, Supabase client, tasarım dili). Mevcut stile birebir uy, yeni UI kütüphanesi ekleme,
hiçbir mevcut alanı bozma.

## 1. Kategori listesi (products.collection alanı)
Kategori açılır listesine şu seçenekleri ekle (mevcutlar kalsın: saat markaları, Rare Bags, Jewellery,
Personalization). "Old Money" seçeneğinin görünen adını "Clothing & Shoes" yap ve kaydederken
"Clothing & Shoes" yaz (site eski "Old Money" değerini de tanıyor, eski ürünlere dokunma).
Yeni seçenekler (tam bu yazımla kaydet):
- Clothing & Shoes
- Accessories
- Belts
- Sunglasses
- Bag Charms
- Key Rings
- Phone Cases & MagSafe
- Wallets & Card Holders
- Scarves
- Straps & Volume Rings
Yeni olanların yanında küçük sarı "YENİ" rozeti göster.

## 2. Bedenler kartı
Formun sağına "Bedenler" kartı ekle. Seçilen kategoriye göre doğru liste otomatik açılır:
- Shoes / Clothing & Shoes (ayakkabı): EU 35 36 37 38 39 40 41 42 43 44 45 46
- Clothing: XS S M L XL XXL
- Jewellery yüzük: 48 50 52 54 56 58 60
- Jewellery bileklik: 14 15 16 17 18 19 20 21 22 23 (cm)
- Belts: 75 80 85 90 95 100 105 110 115 (cm)
Diğer listeler soluk görünür ama elle de açılabilir.
Her beden kutusu 3 durumludur, dokundukça döner:
  boş (gösterme) → siyah (stokta) → üstü çizili gri (stokta yok) → boş
Kaydederken ürünün `translations` JSON'u içindeki `metadata` nesnesine şunu yaz (diğer anahtarlara dokunma):
  "sizes": { "in": ["38","39","40","42"], "out": ["41","43"] }
Hiç beden seçilmediyse "sizes" anahtarını sil.
Alt kısımda küçük açıklama: "Sitede: siyahlar seçilebilir, griler üstü çizili görünür ve WhatsApp'tan sorulur.
Beden girilmeyen üründe beden satırı görünmez."

## 3. Fiyat alanı
Fiyat boş bırakılabilsin; altına gri yardım metni: "Boş bırakılırsa sitede 'Price on request' yazar."
```
