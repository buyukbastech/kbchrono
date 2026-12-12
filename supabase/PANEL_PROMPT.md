# panel.kbchrono.com — "Kayıtlı Müşteriler" menüsü (Antigravity'e verilecek prompt)

> Aşağıdaki bloğu olduğu gibi panel projesinin Antigravity'sine yapıştırın.
> **Önce** `supabase/customers_and_orders.sql` dosyasını Supabase SQL Editor'de çalıştırın.

---

```
Mevcut panel.kbchrono.com yönetim paneline "Kayıtlı Müşteriler" adında yeni bir menü/sekme ekle.
Önce projenin mevcut yapısını incele: kullanılan framework, router, sidebar/menü bileşeni,
Supabase client dosyası, tasarım dili (renkler, tablo/kart/modal bileşenleri). Yeni sayfayı
mevcut stile birebir uyumlu yap; yeni bir UI kütüphanesi ekleme. Mevcut hiçbir sayfayı bozma.

## Arka plan
kbchrono.com web sitesinde müşteriler Supabase Auth ile kayıt olur / giriş yapar.
Sepete ekleme herkese açıktır ama sipariş yalnızca giriş yapmış müşteri tarafından
`place_order()` RPC fonksiyonu ile oluşturulabilir. Gerekli tablolar zaten SQL ile kuruldu
(aynı Supabase projesi, panel de aynı projeyi kullanıyor):

- public.customers          (id, full_name, email, phone, status 'active'|'blocked', notes, created_at, last_sign_in_at)
- public.customers_overview (VIEW: customers + order_count, total_spent_usd, last_order_at)
- public.orders            (id, order_no, customer_id, customer_name, customer_email, customer_phone,
                            delivery_city, delivery_address, currency, subtotal_usd, gift_wrap, gift_note,
                            status 'new'|'confirmed'|'preparing'|'shipped'|'delivered'|'cancelled',
                            admin_notes, created_at, updated_at)
- public.order_items       (id, order_id, product_id, product_ref, product_name, variant_label, size, quantity, unit_price_usd)
- public.admin_users       (email) — panele giriş yapan yöneticilerin e-postası burada olmalı
- public.is_admin()        — RLS bu fonksiyonla çalışır

Panel, Supabase'e yönetici hesabıyla (authenticated rolü, e-postası admin_users'ta kayıtlı) bağlanıyorsa
RLS otomatik olarak tüm müşterileri ve siparişleri gösterir. Panel service_role anahtarı kullanıyorsa
bu anahtar ASLA tarayıcıya gönderilmemeli; yalnızca sunucu tarafında (API route / edge function) kullan.
Tarayıcıda yalnızca anon key + yönetici oturumu kullan.

## Yapılacaklar

1. **Sidebar'a yeni menü:** "Kayıtlı Müşteriler" (uygun bir kullanıcılar ikonuyla), mevcut menü
   öğelerinin yanında. Rota örn. `/customers`. Sadece giriş yapmış yöneticiler erişsin
   (mevcut panel koruması neyse onu kullan).

2. **Liste sayfası** (`customers_overview` view'ından okur):
   - Üstte özet kartlar: Toplam müşteri, Son 7 günde kayıt olan, Sipariş vermiş müşteri, Engelli müşteri.
   - Arama kutusu (ad, e-posta, telefon), durum filtresi (Tümü / Aktif / Engelli),
     sıralama (en yeni kayıt, en çok harcayan, son sipariş).
   - Tablo kolonları: Ad Soyad, E-posta, Telefon, Kayıt Tarihi, Son Giriş, Sipariş Sayısı,
     Toplam Harcama (USD), Durum rozeti.
   - Sayfalama (25 kayıt/sayfa), yükleniyor ve boş durum ekranları.
   - "CSV olarak dışa aktar" butonu (mevcut filtre sonucunu indirir).

3. **Müşteri detay çekmecesi/sayfası** (satıra tıklayınca):
   - Profil bilgileri + Kayıt tarihi + Son giriş.
   - **Durum değiştirme:** Aktif ⇄ Engelli (customers.status update). Engelli müşteri giriş yapabilir
     ama sipariş veremez (place_order bunu zaten reddeder). Onay penceresi göster.
   - **İç not alanı** (customers.notes) — kaydet butonu, müşteriye gösterilmez.
   - **Müşterinin siparişleri:** orders tablosundan customer_id ile filtrele; her sipariş için
     sipariş no, tarih, durum, tutar; satıra tıklayınca order_items kalemleri (ürün adı, referans,
     varyant, beden, adet, birim fiyat).
   - Hızlı iletişim: WhatsApp (https://wa.me/<telefon rakamları>) ve mailto bağlantıları.

4. **Siparişler:** Panelde zaten bir Siparişler bölümü varsa onu orders / order_items tablolarına bağla;
   yoksa "Siparişler" adlı ikinci bir menü de ekle: liste (sipariş no, müşteri, tutar, durum, tarih),
   durum filtresi, sipariş detayı (kalemler, teslimat adresi, hediye paketi/notu),
   durum güncelleme dropdown'u (new → confirmed → preparing → shipped → delivered / cancelled)
   ve admin_notes alanı. Yeni sipariş geldiğinde (status = 'new') menüde sayı rozeti göster.
   Supabase Realtime ile orders tablosunu dinleyip yeni sipariş gelince listeyi yenile.

5. **Güvenlik:**
   - Müşteri e-postasına/şifresine dair hassas veriyi (şifre hash'i vb.) asla çekme; sadece customers/orders.
   - Silme işlemi yapma; müşteri kaldırmak yerine "Engelli" durumunu kullan.
   - Tüm sorgularda hata durumunu kullanıcıya anlaşılır göster.
   - Yönetici olmayan bir oturumda liste boş geliyorsa "Yetkiniz yok — e-postanız admin_users
     tablosunda olmalı" uyarısı göster.

6. **Test:** Yeni bir müşteri hesabıyla kbchrono.com'da kayıt olup bir sipariş verildiğinde müşterinin
   listede göründüğünü, sipariş sayısının arttığını ve durum değişikliğinin çalıştığını doğrula.
   Typecheck/build hatasız geçmeli.

Yaptıklarını bitince kısa bir özet ver: eklenen dosyalar, rota, kullanılan tablolar/view'lar.
```

---

## Çalıştırma sırası
1. `supabase/customers_and_orders.sql` → Supabase **SQL Editor** → Run.
2. SQL içindeki `admin_users` insert satırının yorumunu kaldırıp **panel yöneticisi e-postalarınızı** yazın (panele hangi e-postayla giriş yapıyorsanız o).
3. Yukarıdaki prompt'u panel projesinin Antigravity'sine verin.
4. Supabase → Authentication → Providers → Email: "Confirm email" açıksa yeni müşteriler e-postalarını onaylamadan giriş yapamaz (istemiyorsanız kapatın).

