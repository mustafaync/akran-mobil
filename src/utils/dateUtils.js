// Tarih ve saat işlemleri için küçük yardımcı fonksiyonlar.
// Tarihleri "YYYY-AA-GG", saatleri "SS:DD" biçiminde metin olarak saklıyoruz.

const DAY_NAMES = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const SHORT_DAY_NAMES = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const MONTH_NAMES = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

// Tek haneli sayının başına 0 ekler: 5 -> "05"
function twoDigits(number) {
  return number < 10 ? '0' + number : String(number);
}

// Date nesnesini "2026-12-06" biçimine çevirir
export function formatDateKey(date) {
  return date.getFullYear() + '-' + twoDigits(date.getMonth() + 1) + '-' + twoDigits(date.getDate());
}

// "2026-12-06" metnini Date nesnesine çevirir (yerel saat ile)
export function parseDateKey(dateKey) {
  const parts = dateKey.split('-');
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

// Bugünün tarihini "YYYY-AA-GG" olarak verir
export function getTodayKey() {
  return formatDateKey(new Date());
}

// Verilen tarihe gün ekler
export function addDays(dateKey, dayCount) {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + dayCount);
  return formatDateKey(date);
}

// Bugünden başlayarak istenen sayıda günün listesini verir
export function getNextDays(dayCount) {
  const today = getTodayKey();
  const days = [];
  for (let i = 0; i < dayCount; i++) {
    days.push(addDays(today, i));
  }
  return days;
}

// "09:30" -> 570 (gece yarısından itibaren dakika)
export function timeToMinutes(time) {
  const parts = time.split(':');
  return Number(parts[0]) * 60 + Number(parts[1]);
}

// 570 -> "09:30"
export function minutesToTime(minutes) {
  return twoDigits(Math.floor(minutes / 60)) + ':' + twoDigits(minutes % 60);
}

// Haftanın günü: 0 = Pazar, 1 = Pazartesi ... 6 = Cumartesi
export function getWeekDay(dateKey) {
  return parseDateKey(dateKey).getDay();
}

export function getDayName(weekDay) {
  return DAY_NAMES[weekDay];
}

export function getShortDayName(dateKey) {
  return SHORT_DAY_NAMES[getWeekDay(dateKey)];
}

// "2026-12-06" -> "6 Aralık 2026, Pazar"
export function formatDateLong(dateKey) {
  const date = parseDateKey(dateKey);
  return date.getDate() + ' ' + MONTH_NAMES[date.getMonth()] + ' ' + date.getFullYear() + ', ' + DAY_NAMES[date.getDay()];
}

// "2026-12-06" -> "6 Ara"
export function formatDateShort(dateKey) {
  const date = parseDateKey(dateKey);
  return date.getDate() + ' ' + MONTH_NAMES[date.getMonth()].slice(0, 3);
}

// Şu anki saati dakika cinsinden verir (bugünün geçmiş saatlerini elemek için)
export function getCurrentMinutes() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}
