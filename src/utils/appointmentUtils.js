// AKILLI RANDEVU SİSTEMİ
// Bu dosyadaki fonksiyonlar sadece hesaplama yapar, veri kaydetmez.
// Böylece hem ekranlarda hem de testlerde aynı mantığı kullanabiliyoruz.

import { timeToMinutes, minutesToTime, getWeekDay, addDays } from './dateUtils';

// Saatler kaçar dakika arayla listelensin (09:00, 09:30, 10:00 ...)
export const SLOT_STEP_MINUTES = 30;

// İki zaman aralığı çakışıyor mu?
// [aStart, aEnd) ve [bStart, bEnd) aralıkları, biri diğeri bitmeden başlıyorsa çakışır.
// Örnek: 10:00-10:30 ile 10:30-11:00 çakışmaz (biri bittiğinde diğeri başlar).
export function isOverlapping(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

// Bir çalışanın o günkü aktif (iptal edilmemiş) randevularını verir
export function getEmployeeAppointments(appointments, employeeId, date) {
  return appointments.filter(
    (item) => item.employeeId === employeeId && item.date === date && item.status !== 'cancelled'
  );
}

// Yeni randevu, aynı çalışanın başka bir randevusuyla çakışıyor mu?
// Randevu kaydedilmeden hemen önce bu kontrol tekrar yapılır.
export function hasConflict(newAppointment, appointments) {
  const newStart = timeToMinutes(newAppointment.startTime);
  const newEnd = timeToMinutes(newAppointment.endTime);

  const sameDayAppointments = getEmployeeAppointments(
    appointments,
    newAppointment.employeeId,
    newAppointment.date
  );

  return sameDayAppointments.some((item) => {
    if (item.id === newAppointment.id) return false; // kendisiyle karşılaştırma
    return isOverlapping(newStart, newEnd, timeToMinutes(item.startTime), timeToMinutes(item.endTime));
  });
}

// İşletme o gün açık mı?
export function isBusinessOpen(workingHours, date) {
  return workingHours.days.includes(getWeekDay(date));
}

// Seçilen gün için bütün saatleri, uygun olup olmadıklarıyla birlikte listeler.
// Dönen her eleman: { time: "10:00", available: true/false, reason: "" | "full" | "past" }
export function getTimeSlots({ workingHours, serviceDuration, employeeId, date, appointments, todayKey, currentMinutes }) {
  if (!isBusinessOpen(workingHours, date)) {
    return []; // işletme kapalı
  }

  const openMinutes = timeToMinutes(workingHours.start);
  const closeMinutes = timeToMinutes(workingHours.end);
  const busyAppointments = getEmployeeAppointments(appointments, employeeId, date);
  const slots = [];

  // Hizmet kapanış saatinden önce bitecek şekilde her 30 dakikada bir saat dene
  for (let start = openMinutes; start + serviceDuration <= closeMinutes; start += SLOT_STEP_MINUTES) {
    const end = start + serviceDuration;
    let reason = '';

    if (date === todayKey && start <= currentMinutes) {
      reason = 'past'; // bugünün geçmiş saati
    } else {
      const isFull = busyAppointments.some((item) =>
        isOverlapping(start, end, timeToMinutes(item.startTime), timeToMinutes(item.endTime))
      );
      if (isFull) reason = 'full'; // çalışanın o saatte başka randevusu var
    }

    slots.push({ time: minutesToTime(start), available: reason === '', reason });
  }

  return slots;
}

// Sadece boş saatleri verir
export function getAvailableTimes(options) {
  return getTimeSlots(options)
    .filter((slot) => slot.available)
    .map((slot) => slot.time);
}

// Kullanıcının istediği saat doluysa ona en yakın boş saatleri önerir.
// Örnek: 14:00 dolu ise 13:30 ve 14:30 gibi en yakın saatler önce gelir.
export function suggestAlternativeTimes(availableTimes, requestedTime, count = 3) {
  const requested = timeToMinutes(requestedTime);

  const sortedByDistance = [...availableTimes].sort(
    (a, b) => Math.abs(timeToMinutes(a) - requested) - Math.abs(timeToMinutes(b) - requested)
  );

  // En yakın "count" tanesini al ve ekranda düzgün görünsün diye saate göre sırala
  return sortedByDistance.slice(0, count).sort((a, b) => timeToMinutes(a) - timeToMinutes(b));
}

// Seçilen günde hiç boş saat yoksa sonraki ilk uygun günü bulur (en fazla 14 gün ileriye bakar)
export function findNextAvailableDay(options, maxDays = 14) {
  for (let i = 1; i <= maxDays; i++) {
    const nextDate = addDays(options.date, i);
    const times = getAvailableTimes({ ...options, date: nextDate });
    if (times.length > 0) {
      return { date: nextDate, firstTime: times[0] };
    }
  }
  return null;
}

// Hizmet süresine göre bitiş saatini hesaplar: ("10:00", 45) -> "10:45"
export function calculateEndTime(startTime, duration) {
  return minutesToTime(timeToMinutes(startTime) + duration);
}
