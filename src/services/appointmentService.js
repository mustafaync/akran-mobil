// Randevu oluşturma, listeleme ve durum değiştirme işlemleri

import { KEYS, readData, saveData, createId } from './storage';
import { hasConflict, calculateEndTime, isBusinessOpen } from '../utils/appointmentUtils';
import { getTodayKey, getCurrentMinutes, timeToMinutes } from '../utils/dateUtils';

// Randevu durumları ve ekranda görünen Türkçe karşılıkları
export const STATUS_LABELS = {
  pending: 'Onay bekliyor',
  approved: 'Onaylandı',
  cancelled: 'İptal edildi',
};

export async function getAllAppointments() {
  return (await readData(KEYS.appointments)) || [];
}

export async function getCustomerAppointments(customerId) {
  const appointments = await getAllAppointments();
  return appointments.filter((item) => item.customerId === customerId);
}

export async function getBusinessAppointments(businessId) {
  const appointments = await getAllAppointments();
  return appointments.filter((item) => item.businessId === businessId);
}

// Yeni randevu oluşturur.
// Saat ekranda boş görünse bile, kaydetmeden hemen önce çakışma tekrar kontrol edilir.
// (Örneğin kullanıcı ekranı açık bırakırken başka biri aynı saati almış olabilir.)
export async function createAppointment({ customer, business, service, employee, date, startTime }) {
  const appointments = await getAllAppointments();

  const newAppointment = {
    id: createId('a'),
    businessId: business.id,
    businessName: business.name,
    customerId: customer.id,
    customerName: customer.name,
    serviceId: service.id,
    serviceName: service.name,
    price: service.price,
    employeeId: employee.id,
    employeeName: employee.name,
    date,
    startTime,
    endTime: calculateEndTime(startTime, service.duration),
    status: 'pending', // işletme onaylayana kadar beklemede
  };

  // 1) İşletme o gün kapalı mı?
  if (!isBusinessOpen(business.workingHours, date)) {
    throw new Error('İşletme seçilen gün kapalıdır.');
  }

  // 2) Geçmiş bir saat mi seçilmiş?
  if (date < getTodayKey() || (date === getTodayKey() && timeToMinutes(startTime) <= getCurrentMinutes())) {
    throw new Error('Geçmiş bir saate randevu alınamaz.');
  }

  // 3) Aynı çalışanın bu saatte başka randevusu var mı?
  if (hasConflict(newAppointment, appointments)) {
    throw new Error('Bu saat az önce doldu. Lütfen başka bir saat seçin.');
  }

  await saveData(KEYS.appointments, [...appointments, newAppointment]);
  return newAppointment;
}

// Randevu durumunu değiştirir: onaylama ("approved") veya iptal ("cancelled")
export async function updateAppointmentStatus(appointmentId, status) {
  const appointments = await getAllAppointments();
  const updated = appointments.map((item) => (item.id === appointmentId ? { ...item, status } : item));
  await saveData(KEYS.appointments, updated);
}

// Randevuları tarih ve saate göre sıralar (en yakın önce)
export function sortAppointments(list) {
  return [...list].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
  });
}
