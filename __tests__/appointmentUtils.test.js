// Akıllı randevu fonksiyonlarının otomatik testleri.
// Çalıştırmak için: npm test

import {
  isOverlapping,
  hasConflict,
  getTimeSlots,
  getAvailableTimes,
  suggestAlternativeTimes,
  findNextAvailableDay,
  calculateEndTime,
} from '../src/utils/appointmentUtils';
import { timeToMinutes } from '../src/utils/dateUtils';

// 2030-01-07 bir Pazartesi günüdür (testler bugünün tarihinden etkilenmesin diye sabit tarih)
const MONDAY = '2030-01-07';
const SUNDAY = '2030-01-06';

const workingHours = { start: '09:00', end: '12:00', days: [1, 2, 3, 4, 5, 6] };

const appointments = [
  { id: 'x1', employeeId: 'e1', date: MONDAY, startTime: '10:00', endTime: '10:30', status: 'approved' },
  { id: 'x2', employeeId: 'e1', date: MONDAY, startTime: '11:00', endTime: '12:00', status: 'pending' },
  { id: 'x3', employeeId: 'e1', date: MONDAY, startTime: '09:00', endTime: '09:30', status: 'cancelled' },
  { id: 'x4', employeeId: 'e2', date: MONDAY, startTime: '09:00', endTime: '12:00', status: 'approved' },
];

const baseOptions = {
  workingHours,
  serviceDuration: 30,
  employeeId: 'e1',
  date: MONDAY,
  appointments,
  todayKey: '2030-01-01', // test günü geçmişte kalmasın
  currentMinutes: 0,
};

describe('isOverlapping', () => {
  test('iç içe geçen aralıklar çakışır', () => {
    expect(isOverlapping(600, 660, 630, 690)).toBe(true);
  });
  test('art arda gelen aralıklar çakışmaz', () => {
    expect(isOverlapping(600, 630, 630, 660)).toBe(false);
  });
});

describe('hasConflict', () => {
  test('aynı çalışan, aynı saat -> çakışma var', () => {
    const newAppointment = { id: 'n1', employeeId: 'e1', date: MONDAY, startTime: '10:15', endTime: '10:45' };
    expect(hasConflict(newAppointment, appointments)).toBe(true);
  });
  test('farklı çalışan aynı saatte randevu alabilir', () => {
    const newAppointment = { id: 'n2', employeeId: 'e3', date: MONDAY, startTime: '10:00', endTime: '10:30' };
    expect(hasConflict(newAppointment, appointments)).toBe(false);
  });
  test('iptal edilen randevunun saati tekrar alınabilir', () => {
    const newAppointment = { id: 'n3', employeeId: 'e1', date: MONDAY, startTime: '09:00', endTime: '09:30' };
    expect(hasConflict(newAppointment, appointments)).toBe(false);
  });
});

describe('getTimeSlots', () => {
  test('dolu saatler seçilemez olarak işaretlenir', () => {
    const slots = getTimeSlots(baseOptions);
    const slotAt = (time) => slots.find((slot) => slot.time === time);

    expect(slots.map((slot) => slot.time)).toEqual(['09:00', '09:30', '10:00', '10:30', '11:00', '11:30']);
    expect(slotAt('10:00').available).toBe(false);
    expect(slotAt('10:00').reason).toBe('full');
    expect(slotAt('09:00').available).toBe(true); // iptal edilen randevu saati boş
    expect(slotAt('11:30').available).toBe(false);
  });

  test('60 dakikalık hizmet bir sonraki randevuya taşamaz', () => {
    const times = getAvailableTimes({ ...baseOptions, serviceDuration: 60 });
    // 09:30-10:30 aralığı 10:00 randevusuyla çakıştığı için listede olmamalı
    expect(times).toEqual(['09:00']);
  });

  test('işletme kapalı olduğu gün saat listelenmez', () => {
    expect(getTimeSlots({ ...baseOptions, date: SUNDAY })).toEqual([]);
  });

  test('bugünün geçmiş saatleri seçilemez', () => {
    const slots = getTimeSlots({ ...baseOptions, todayKey: MONDAY, currentMinutes: timeToMinutes('09:45') });
    expect(slots.find((slot) => slot.time === '09:30').reason).toBe('past');
  });
});

describe('suggestAlternativeTimes', () => {
  test('istenen saate en yakın boş saatleri önerir', () => {
    const free = ['09:00', '09:30', '10:30', '13:00', '16:00'];
    expect(suggestAlternativeTimes(free, '10:00', 3)).toEqual(['09:00', '09:30', '10:30']);
  });
});

describe('findNextAvailableDay', () => {
  test('çalışanın günü tamamen doluysa sonraki uygun günü bulur', () => {
    const result = findNextAvailableDay({ ...baseOptions, employeeId: 'e2' });
    expect(result).toEqual({ date: '2030-01-08', firstTime: '09:00' });
  });
});

describe('calculateEndTime', () => {
  test('hizmet süresini başlangıç saatine ekler', () => {
    expect(calculateEndTime('10:00', 45)).toBe('10:45');
    expect(calculateEndTime('09:30', 120)).toBe('11:30');
  });
});
