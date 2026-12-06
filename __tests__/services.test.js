// Veri servislerinin otomatik testleri: giriş/kayıt, şifre güvenliği, randevu kuralları,
// kullanıcı verilerinin ayrılması ve uygulama yeniden açıldığında verilerin korunması.
// Çalıştırmak için: npm test

import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeData, readData, KEYS } from '../src/services/storage';
import * as authService from '../src/services/authService';
import * as appointmentService from '../src/services/appointmentService';
import { getBusinessById, getServicesByBusiness, saveService } from '../src/services/businessService';
import { addDays, getTodayKey, getWeekDay } from '../src/utils/dateUtils';

// Testlerde telefon hafızası yerine bellekte çalışan AsyncStorage taklidi kullanılır
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// expo-crypto yerine Node.js'in kendi SHA-256 fonksiyonu kullanılır (aynı sonucu verir)
jest.mock('expo-crypto', () => {
  const nodeCrypto = require('crypto');
  return {
    CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
    randomUUID: () => nodeCrypto.randomUUID(),
    digestStringAsync: async (algorithm, text) => nodeCrypto.createHash('sha256').update(text).digest('hex'),
  };
});

// Makas Berber'in açık olduğu (Pazar olmayan) ilk gelecek gün
function nextOpenDay() {
  let day = addDays(getTodayKey(), 3);
  while (getWeekDay(day) === 0) day = addDays(day, 1);
  return day;
}

async function bookingInput(customer, startTime, date = nextOpenDay(), employeeId = 'e1', serviceId = 's1') {
  const business = await getBusinessById('b1');
  const service = (await getServicesByBusiness('b1')).find((item) => item.id === serviceId);
  const employee = business.employees.find((item) => item.id === employeeId);
  return { customer, business, service, employee, date, startTime };
}

beforeEach(async () => {
  await AsyncStorage.clear();
  await initializeData();
});

describe('Giriş ve kayıt', () => {
  test('demo müşteri hesabıyla giriş yapılabilir', async () => {
    const user = await authService.login('musteri@akran.com', '123456');
    expect(user.name).toBe('Ali Yılmaz');
    expect(user.role).toBe('customer');
  });

  test('yanlış şifre ile giriş yapılamaz', async () => {
    await expect(authService.login('musteri@akran.com', 'yanlis')).rejects.toThrow('E-posta veya şifre hatalı.');
  });

  test('aynı e-posta ile ikinci kayıt engellenir', async () => {
    const form = { name: 'Deniz Kaya', email: 'deniz@mail.com', phone: '05321234567', password: 'gizli123' };
    await authService.register(form);
    await expect(authService.register({ ...form, email: 'DENIZ@mail.com' })).rejects.toThrow('zaten var');
  });

  test('yeni kayıt olan kullanıcı daha sonra giriş yapabilir', async () => {
    await authService.register({ name: 'Deniz Kaya', email: 'deniz@mail.com', phone: '05321234567', password: 'gizli123' });
    await authService.logout();
    const user = await authService.login('deniz@mail.com', 'gizli123');
    expect(user.name).toBe('Deniz Kaya');
  });
});

describe('Şifre güvenliği', () => {
  test('şifreler hafızada düz metin olarak saklanmaz', async () => {
    await authService.register({ name: 'Deniz Kaya', email: 'deniz@mail.com', phone: '05321234567', password: 'gizli123' });
    const storedText = JSON.stringify(await readData(KEYS.users));
    expect(storedText).not.toContain('gizli123');
    expect(storedText).not.toContain('"password"');
    expect(storedText).not.toContain('"123456"'); // demo şifresi de özetlenmiş olmalı
  });

  test('aynı şifre farklı kullanıcılarda farklı özet üretir (tuz kullanımı)', async () => {
    const users = await readData(KEYS.users);
    expect(users[0].passwordHash).toHaveLength(64);
    expect(users[0].passwordHash).not.toBe(users[1].passwordHash); // ikisinin de şifresi 123456
  });

  test('ekranlara gönderilen kullanıcı nesnesinde şifre bilgisi yoktur', async () => {
    const user = await authService.login('musteri@akran.com', '123456');
    expect(user.passwordHash).toBeUndefined();
    expect(user.salt).toBeUndefined();
  });

  test('eski sürümden kalan düz şifreler uygulama açılınca özetlenir', async () => {
    const users = await readData(KEYS.users);
    users.push({ id: 'eski', name: 'Eski Kullanıcı', email: 'eski@mail.com', phone: '', role: 'customer', password: 'eski123' });
    await AsyncStorage.setItem(KEYS.users, JSON.stringify(users));

    await initializeData(); // uygulamanın tekrar açılması

    expect(JSON.stringify(await readData(KEYS.users))).not.toContain('eski123');
    const user = await authService.login('eski@mail.com', 'eski123');
    expect(user.name).toBe('Eski Kullanıcı');
  });
});

describe('Randevu kuralları', () => {
  test('boş saate randevu oluşturulur ve "onay bekliyor" durumunda başlar', async () => {
    const customer = await authService.login('musteri@akran.com', '123456');
    const appointment = await appointmentService.createAppointment(await bookingInput(customer, '10:00'));
    expect(appointment.status).toBe('pending');
    expect(appointment.endTime).toBe('10:30');
  });

  test('aynı çalışana aynı saatte ikinci randevu verilmez', async () => {
    const customer = await authService.login('musteri@akran.com', '123456');
    await appointmentService.createAppointment(await bookingInput(customer, '10:00'));
    await expect(appointmentService.createAppointment(await bookingInput(customer, '10:00'))).rejects.toThrow('doldu');
  });

  test('hizmet süresine göre çakışma kontrol edilir (60 dk hizmet sonraki randevuya taşamaz)', async () => {
    const customer = await authService.login('musteri@akran.com', '123456');
    await appointmentService.createAppointment(await bookingInput(customer, '11:00')); // 11:00-11:30
    // 10:30'da başlayan 60 dakikalık "Saç + Sakal" 11:30'a kadar sürer -> çakışır
    await expect(
      appointmentService.createAppointment(await bookingInput(customer, '10:30', nextOpenDay(), 'e1', 's3'))
    ).rejects.toThrow('doldu');
  });

  test('farklı çalışan aynı saatte randevu alabilir', async () => {
    const customer = await authService.login('musteri@akran.com', '123456');
    await appointmentService.createAppointment(await bookingInput(customer, '10:00', nextOpenDay(), 'e1'));
    const second = await appointmentService.createAppointment(await bookingInput(customer, '10:00', nextOpenDay(), 'e2'));
    expect(second.employeeId).toBe('e2');
  });

  test('geçmiş tarihe randevu alınamaz', async () => {
    const customer = await authService.login('musteri@akran.com', '123456');
    let pastDay = addDays(getTodayKey(), -2);
    while (getWeekDay(pastDay) === 0) pastDay = addDays(pastDay, -1);
    await expect(appointmentService.createAppointment(await bookingInput(customer, '10:00', pastDay))).rejects.toThrow('Geçmiş');
  });

  test('işletmenin kapalı olduğu güne randevu alınamaz', async () => {
    const customer = await authService.login('musteri@akran.com', '123456');
    let sunday = addDays(getTodayKey(), 1);
    while (getWeekDay(sunday) !== 0) sunday = addDays(sunday, 1);
    await expect(appointmentService.createAppointment(await bookingInput(customer, '10:00', sunday))).rejects.toThrow('kapalı');
  });

  test('iptal edilen randevunun saati tekrar alınabilir', async () => {
    const customer = await authService.login('musteri@akran.com', '123456');
    const first = await appointmentService.createAppointment(await bookingInput(customer, '10:00'));
    await appointmentService.updateAppointmentStatus(first.id, 'cancelled');
    const again = await appointmentService.createAppointment(await bookingInput(customer, '10:00'));
    expect(again.status).toBe('pending');
  });

  test('işletme randevuyu onaylayabilir', async () => {
    const customer = await authService.login('musteri@akran.com', '123456');
    const appointment = await appointmentService.createAppointment(await bookingInput(customer, '12:00'));
    await appointmentService.updateAppointmentStatus(appointment.id, 'approved');
    const list = await appointmentService.getBusinessAppointments('b1');
    expect(list.find((item) => item.id === appointment.id).status).toBe('approved');
  });
});

describe('Kullanıcı verilerinin ayrılması', () => {
  test('müşteri sadece kendi randevularını görür', async () => {
    const ali = await authService.login('musteri@akran.com', '123456');
    await appointmentService.createAppointment(await bookingInput(ali, '10:00'));
    const deniz = await authService.register({ name: 'Deniz Kaya', email: 'deniz@mail.com', phone: '05321234567', password: 'gizli123' });
    await appointmentService.createAppointment(await bookingInput(deniz, '13:00'));

    const denizList = await appointmentService.getCustomerAppointments(deniz.id);
    expect(denizList).toHaveLength(1);
    expect(denizList.every((item) => item.customerId === deniz.id)).toBe(true);
  });

  test('işletme sadece kendi işletmesinin randevularını görür', async () => {
    const list = await appointmentService.getBusinessAppointments('b1');
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((item) => item.businessId === 'b1')).toBe(true);
    expect(await appointmentService.getBusinessAppointments('b2')).toHaveLength(0);
  });
});

describe('Verilerin korunması', () => {
  test('uygulama kapatılıp açıldığında (yeniden başlatma) randevu, hizmet ve oturum korunur', async () => {
    const customer = await authService.login('musteri@akran.com', '123456');
    const appointment = await appointmentService.createAppointment(await bookingInput(customer, '16:00'));
    await saveService({ businessId: 'b1', name: 'Çocuk Tıraşı', duration: 30, price: 200 });

    await initializeData(); // uygulama yeniden açıldığında çalışan fonksiyon

    const all = await appointmentService.getAllAppointments();
    expect(all.some((item) => item.id === appointment.id)).toBe(true);
    expect((await getServicesByBusiness('b1')).some((item) => item.name === 'Çocuk Tıraşı')).toBe(true);
    expect((await authService.getCurrentUser()).id).toBe(customer.id); // tekrar giriş gerekmez
  });
});
