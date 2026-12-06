# AKRAN – Akıllı Kolay Randevu (Mobil Uygulama)

Berber, kuaför, güzellik salonu gibi randevuyla çalışan işletmelerden kolayca randevu alınmasını sağlayan React Native (Expo) mobil uygulaması.

| | |
|---|---|
| **Üniversite** | İstanbul Beykent Üniversitesi |
| **Bölüm** | Bilgisayar Mühendisliği |
| **Danışman** | Fuat Candan |
| **Hazırlayanlar** | Mustafa Yancı, Mustafa Ata |

> **Önemli not – Veriler:** AKRAN web projesinde (Next.js tanıtım sitesi) henüz bir backend / API bulunmamaktadır. Bu nedenle mobil uygulama **test amaçlı örnek verilerle** çalışır. Veriler telefonun hafızasında (AsyncStorage) saklanır. Gerçek bir sunucu eklendiğinde yalnızca `src/services` klasöründeki dosyaların API çağrısı yapacak şekilde değiştirilmesi yeterlidir; ekranlar aynı kalır.

---

## 1. Özellikler

### Müşteri
- Giriş yapma ve kayıt olma (form doğrulamalı)
- İşletmeleri listeleme, ada/semte göre arama, kategoriye göre filtreleme
- İşletme detayı: adres, telefon, çalışma saatleri, çalışanlar, hizmetler
- Hizmet → çalışan → tarih → saat seçerek randevu oluşturma
- Randevularım: yaklaşan ve geçmiş/iptal edilen randevular
- Randevu iptal etme
- Profil düzenleme (ad soyad, telefon), çıkış

### İşletme sahibi
- Gelen randevuları durumlarına göre listeleme (onay bekleyen / onaylanan / iptal)
- Randevu onaylama ve iptal etme
- Günlük randevu takvimi (çalışanlara göre gruplanmış, gün gün ileri/geri)
- Hizmet ekleme, düzenleme, silme (ad, süre, fiyat)
- Çalışma saatleri (açılış/kapanış) ve açık günleri belirleme

### Akıllı randevu sistemi
- Seçilen gün için **boş saatler otomatik listelenir** (30 dakikalık aralıklarla).
- **Dolu saatler** gri ve üstü çizili görünür, seçilemez. Bugünün geçmiş saatleri de seçilemez.
- **Aynı çalışana çakışan randevu verilmez.** Hizmet süresi hesaba katılır (ör. 60 dakikalık hizmet, 30 dakika sonra başlayan randevuya taşamaz).
- Dolu bir saate dokunulursa **en yakın 3 boş saat önerilir**.
- Seçilen günde hiç boş saat yoksa veya işletme kapalıysa **ilk uygun gün ve saat önerilir**.
- İptal edilen randevunun saati tekrar boşa çıkar.

---

## 2. Kurulum ve Çalıştırma

### Gerekenler
- [Node.js](https://nodejs.org/) 20 veya üzeri
- Telefonda **Expo Go** uygulaması (App Store / Google Play). Expo Go'nun güncel sürümü kurulu olmalıdır (proje Expo SDK 58 kullanır).

### Adımlar
```bash
# 1) Bağımlılıkları yükle
npm install

# 2) Geliştirme sunucusunu başlat
npx expo start
```
3. Terminalde çıkan **QR kodu** telefonla okutun:
   - **Android:** Expo Go uygulamasının içinden "Scan QR code"
   - **iOS:** Telefonun kamera uygulamasıyla
4. Telefon ile bilgisayar **aynı Wi-Fi ağında** olmalıdır. Bağlanmazsa `npx expo start --tunnel` komutunu deneyin.

### Diğer komutlar
```bash
npm test            # akıllı randevu fonksiyonlarının otomatik testleri (12 test)
npm run lint        # kod kontrolü (ESLint)
npx expo start --web  # bilgisayarda tarayıcıda önizleme
```

### Demo hesaplar
Giriş ekranındaki **Müşteri** / **İşletme** butonları bilgileri otomatik doldurur.

| Rol | E-posta | Şifre |
|---|---|---|
| Müşteri | musteri@akran.com | 123456 |
| İşletme sahibi (Makas Berber) | isletme@akran.com | 123456 |

Profil ekranındaki **"Demo verilerini sıfırla"** butonu bütün değişiklikleri silip örnek verileri yeniden yükler.

---

## 3. Kullanılan Teknolojiler ve Tercih Nedenleri

| Teknoloji | Neden tercih edildi? |
|---|---|
| **React Native** | Tek kod ile hem Android hem iOS uygulaması yazılabilir. Web projesinde kullanılan React bilgisi doğrudan kullanılabilir. |
| **Expo** | Android Studio / Xcode kurmadan, Expo Go ile telefonda hemen test edilebilir. Kurulum ve derleme süreci basittir. |
| **JavaScript** | Ek tip sistemi öğrenmeden okunabilir ve anlaşılır kod yazmak için. |
| **React Navigation** | React Native'de en yaygın kullanılan sayfa geçiş kütüphanesi. Alt menü (Bottom Tabs) ve sayfa yığını (Stack) sağlar. |
| **StyleSheet** | React Native'in kendi stil sistemi; ek kütüphane gerektirmez. |
| **AsyncStorage** | Backend olmadığı için verileri telefonda kalıcı saklamanın en basit yolu. |
| **@expo/vector-icons** | Expo ile birlikte gelen hazır ikon seti (Ionicons). |
| **Jest** | Randevu algoritmasının doğru çalıştığını otomatik testlerle göstermek için. |

Renkler AKRAN web sitesinin paletinden alınmıştır (`tailwind.config.ts` → akran yeşili `#16a34a`, `#22c55e`).

---

## 4. Klasör Yapısı

```
akran-mobil/
├── App.js                      # Başlangıç noktası
├── assets/                     # Logo ve uygulama ikonları
├── __tests__/                  # Otomatik testler
└── src/
    ├── theme/colors.js         # Renkler, yazı boyutları (tüm ekranlarda ortak)
    ├── data/sampleData.js      # Örnek (test) veriler: işletmeler, hizmetler, kullanıcılar
    ├── utils/
    │   ├── appointmentUtils.js # ★ Akıllı randevu algoritması
    │   ├── dateUtils.js        # Tarih/saat yardımcıları
    │   └── alerts.js           # Uyarı ve onay pencereleri
    ├── services/               # Veri işlemleri (backend eklenince sadece burası değişir)
    │   ├── storage.js          # AsyncStorage okuma/yazma, örnek verilerin yüklenmesi
    │   ├── authService.js      # Giriş, kayıt, profil
    │   ├── businessService.js  # İşletme, hizmet, çalışma saatleri
    │   └── appointmentService.js # Randevu oluşturma, listeleme, onay/iptal
    ├── context/AuthContext.js  # Giriş yapan kullanıcıyı tüm ekranlarla paylaşır
    ├── navigation/AppNavigator.js # Ekran yapısı ve alt menüler
    ├── components/             # Tekrar kullanılan parçalar (buton, input, randevu kartı...)
    └── screens/
        ├── auth/               # Giriş, Kayıt
        ├── customer/           # İşletmeler, İşletme Detayı, Randevu Al, Randevularım
        ├── business/           # Randevular, Takvim, Hizmetler, Hizmet Formu, Çalışma Saatleri
        └── ProfileScreen.js    # Müşteri ve işletme ortak profil ekranı
```

Kod katmanları: **Ekranlar** (screens) → **Servisler** (services) → **Depolama** (AsyncStorage). Ekranlar veriye doğrudan değil, servisler üzerinden ulaşır.

---

## 5. Veri Modeli

Veriler AsyncStorage'da 4 ayrı liste (JSON) olarak tutulur. Bir ilişkisel veritabanındaki tablolara karşılık gelirler:

```
users          : id, name, email, phone, password, role ("customer" | "business"), businessId
businesses     : id, name, category, address, phone, description, rating,
                 workingHours { start: "09:00", end: "20:00", days: [1..6] },
                 employees [ { id, name } ]
services       : id, businessId, name, duration (dakika), price
appointments   : id, businessId, customerId, serviceId, employeeId,
                 date ("2026-12-07"), startTime ("14:00"), endTime ("14:30"),
                 status ("pending" | "approved" | "cancelled")
```

İlişkiler:
- Bir **işletmenin** birden çok **hizmeti** ve **çalışanı** vardır (`services.businessId`).
- Bir **randevu**; bir müşteriye, bir işletmeye, bir hizmete ve bir çalışana bağlıdır.
- İşletme sahibi kullanıcı, `businessId` alanıyla kendi işletmesine bağlanır.
- Randevular silinmez; iptal edildiğinde `status = "cancelled"` yapılır. Böylece geçmiş kaydı korunur.
- Hızlı listeleme için randevuya işletme adı, hizmet adı ve çalışan adı da kopyalanır.

Yeni randevu `pending` (onay bekliyor) durumunda oluşur. İşletme onaylayınca `approved` olur. Onay bekleyen randevu da saati doldurur; böylece aynı saate iki talep gelmez.

---

## 6. Randevu Algoritmasının Mantığı

Kod: `src/utils/appointmentUtils.js`. Saatler hesaplama kolaylığı için **gece yarısından itibaren dakikaya** çevrilir (`"09:30"` → `570`).

### a) Çakışma kontrolü – `isOverlapping`
İki zaman aralığı, biri bitmeden diğeri başlıyorsa çakışır:

```
çakışır  ⇔  yeniBaşlangıç < mevcutBitiş  VE  mevcutBaşlangıç < yeniBitiş
```
- 10:00–10:30 ile 10:15–10:45 → çakışır
- 10:00–10:30 ile 10:30–11:00 → çakışmaz (biri bittiğinde diğeri başlar)

### b) Boş saatleri listeleme – `getTimeSlots`
1. İşletme o gün kapalıysa boş liste döner.
2. Açılış saatinden başlayarak 30'ar dakika ilerlenir. Hizmet, kapanış saatinden önce bitmelidir.
3. Her aday saat için bitiş = başlangıç + hizmet süresi hesaplanır.
4. Bugünse ve saat geçmişse → `past` (seçilemez).
5. Seçilen çalışanın o günkü **iptal edilmemiş** randevularından biriyle çakışıyorsa → `full` (dolu).
6. Diğerleri boştur.

Örnek: Çalışanın 10:00–10:30 randevusu varsa ve 60 dakikalık hizmet seçildiyse 09:30 da dolu görünür, çünkü 09:30–10:30 aralığı mevcut randevuyla çakışır.

### c) Alternatif saat önerisi – `suggestAlternativeTimes`
Boş saatler, istenen saate olan **uzaklığa** (dakika farkının mutlak değeri) göre sıralanır ve en yakın 3 tanesi gösterilir. 14:00 doluysa 13:30, 14:30 gibi saatler önerilir.

### d) Sonraki uygun gün – `findNextAvailableDay`
Seçilen günde hiç boş saat yoksa, sonraki 14 gün sırayla denenir ve ilk boş saati olan gün önerilir.

### e) Kaydetmeden önce son kontrol – `createAppointment`
Ekranda boş görünen saat, kaydetme anında **tekrar kontrol edilir** (işletme açık mı, saat geçmiş mi, çakışma var mı). Böylece ekran açıkken saat başkası tarafından alınmışsa randevu oluşturulmaz ve kullanıcıya "Bu saat az önce doldu" mesajı gösterilir.

> **Sınırlılık:** Veriler tek bir telefonda tutulduğu için bu kontrol aynı cihazdaki işlemleri korur. Farklı telefonlardan **aynı anda** gelen isteklerin çakışmasını kesin olarak önlemek için ortak bir backend ve veritabanı gerekir. Önerilen çözüm: PostgreSQL'de aynı çalışan için zaman aralıkları kesişen randevuları reddeden bir veritabanı kısıtı (`EXCLUDE` constraint). Bu, projenin bir sonraki aşamasıdır.

### Testler
`__tests__/appointmentUtils.test.js` dosyasında 12 otomatik test vardır: çakışma, iptal edilen saatin tekrar kullanılması, farklı çalışanın aynı saatte randevu alabilmesi, hizmet süresinin taşmaması, kapalı gün, geçmiş saat, alternatif saat önerisi ve sonraki uygun gün.

---

## 7. Önemli Fonksiyonlar

| Fonksiyon | Dosya | Ne yapar? |
|---|---|---|
| `initializeData` | services/storage.js | İlk açılışta örnek verileri AsyncStorage'a yazar. |
| `login` / `register` | services/authService.js | E-posta ve şifreyi kontrol eder / yeni müşteri hesabı açar, e-posta tekrarını engeller. |
| `getTimeSlots` | utils/appointmentUtils.js | Seçilen gün ve çalışan için saatleri "boş / dolu / geçmiş" olarak hesaplar. |
| `hasConflict` | utils/appointmentUtils.js | Yeni randevunun aynı çalışanın başka randevusuyla çakışıp çakışmadığını bulur. |
| `createAppointment` | services/appointmentService.js | Son kontrolleri yapıp randevuyu "onay bekliyor" olarak kaydeder. |
| `updateAppointmentStatus` | services/appointmentService.js | Randevuyu onaylar veya iptal eder. |
| `updateWorkingHours` | services/businessService.js | İşletmenin açılış/kapanış saatini ve açık günlerini günceller. |
| `AuthProvider` / `useAuth` | context/AuthContext.js | Giriş yapan kullanıcıyı uygulama genelinde paylaşır; rolüne göre ekranlar değişir. |

---

## 8. Sınırlılıklar ve Geliştirme Önerileri

- Gerçek backend yok; veriler tek cihazda saklanıyor. Bir sonraki adım: Node.js/Express veya Next.js API + PostgreSQL.
- Şifreler test amaçlı düz metin saklanıyor. Gerçek sistemde sunucuda hash'lenmeli (bcrypt) ve oturum için token (JWT) kullanılmalı.
- İşletme hesabı uygulamadan oluşturulamıyor; demo işletme hesabı kullanılıyor.
- Çalışan ekleme/çıkarma ekranı yok (çalışanlar örnek veride tanımlı).
- Bildirim (randevu hatırlatma) yok.

---

## 9. Geliştirme Sürecine Dair Not

Bu uygulamanın geliştirilmesinde yapay zekâ destekli bir araçtan (Claude) yardım alınmıştır.
