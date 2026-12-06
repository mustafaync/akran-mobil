# AKRAN Mobil – Sunum İçin Teknik Açıklama

**AKRAN (Akıllı Kolay Randevu)**; berber, kuaför ve güzellik salonu gibi işletmelerden randevu alınmasını sağlayan bir mobil uygulamadır. Uygulama **React Native** ve **Expo** ile geliştirilmiştir; tek kod tabanı hem Android hem iOS'ta çalışır ve **Expo Go** ile telefonda test edilebilir.

## Mimari (3 katman)
1. **Ekranlar (screens):** Kullanıcının gördüğü arayüz. React'in `useState` ve `useEffect` hook'larıyla yazıldı.
2. **Servisler (services):** Giriş, işletme ve randevu işlemleri. Ekranlar veriye sadece servisler üzerinden ulaşır.
3. **Depolama (AsyncStorage):** Projede henüz backend olmadığı için veriler telefonda JSON olarak saklanıyor. Backend eklendiğinde yalnızca servis katmanı değişecek.

Sayfa geçişleri **React Navigation** ile yapılır. Giriş yapan kullanıcının rolüne göre farklı alt menü açılır:
- **Müşteri:** İşletmeler · Randevularım · Profil
- **İşletme:** Randevular · Takvim · Hizmetler · Saatler · Profil

## Akıllı randevu algoritması
- Saatler dakikaya çevrilir (`09:30 → 570`), hesaplama tam sayılarla yapılır.
- Açılış saatinden başlayarak 30 dakikalık aralıklar oluşturulur; hizmet kapanıştan önce bitmelidir.
- Her aday saat, seçilen **çalışanın** o günkü iptal edilmemiş randevularıyla karşılaştırılır.
- **Çakışma kuralı:** `yeniBaşlangıç < mevcutBitiş` ve `mevcutBaşlangıç < yeniBitiş` ise iki randevu çakışır.
- Dolu ve geçmiş saatler seçilemez. Dolu saate dokunulursa **en yakın 3 boş saat** önerilir; gün tamamen doluysa **ilk uygun gün** gösterilir.
- Randevu kaydedilmeden hemen önce çakışma **tekrar kontrol edilir**.
- Algoritma, 12 otomatik testle (Jest) doğrulanmıştır.

## Veri modeli
`users`, `businesses` (çalışma saatleri ve çalışanlar dahil), `services` ve `appointments` olmak üzere dört liste. Randevu; müşteri, işletme, hizmet ve çalışana bağlıdır. Durumu `onay bekliyor → onaylandı / iptal edildi` şeklinde değişir; randevular silinmez.

## Sınırlılıklar ve sonraki adım
Veriler tek cihazda tutulduğu için farklı telefonlardan aynı anda gelen istekler henüz ortak bir sunucuda kontrol edilmiyor. Sonraki aşamada bir backend (Node.js + PostgreSQL) eklenecek ve çakışma kontrolü veritabanı kısıtıyla da garanti altına alınacaktır. Şifreler şu an test amaçlı düz metin tutulmaktadır; gerçek sistemde hash'lenecektir.
