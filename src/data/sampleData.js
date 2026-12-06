// ÖRNEK (TEST) VERİLER
// Projenin şu an çalışan bir backend sunucusu yoktur. Uygulama ilk açıldığında
// bu veriler telefonun hafızasına (AsyncStorage) kopyalanır ve oradan kullanılır.
// Gerçek backend eklendiğinde sadece src/services klasöründeki dosyalar değişecektir.

import { addDays, getTodayKey } from '../utils/dateUtils';

// Haftanın günleri: 0 = Pazar, 1 = Pazartesi ... 6 = Cumartesi
const WEEKDAYS_AND_SATURDAY = [1, 2, 3, 4, 5, 6];

export const sampleBusinesses = [
  {
    id: 'b1',
    name: 'Makas Berber',
    category: 'Berber',
    address: 'Bağdat Cad. No: 112, Kadıköy / İstanbul',
    phone: '0216 555 10 20',
    description: 'Klasik ve modern erkek saç kesimi, sakal tıraşı ve bakım hizmetleri.',
    rating: 4.8,
    workingHours: { start: '09:00', end: '20:00', days: WEEKDAYS_AND_SATURDAY },
    employees: [
      { id: 'e1', name: 'Ahmet Usta' },
      { id: 'e2', name: 'Emre Kaya' },
    ],
  },
  {
    id: 'b2',
    name: 'Saç Tasarım Kuaför',
    category: 'Kuaför',
    address: 'Atatürk Bulvarı No: 45, Beylikdüzü / İstanbul',
    phone: '0212 555 30 40',
    description: 'Kesim, fön, boya ve saç bakımı için uzman kadromuzla hizmetinizdeyiz.',
    rating: 4.6,
    workingHours: { start: '10:00', end: '19:00', days: WEEKDAYS_AND_SATURDAY },
    employees: [
      { id: 'e3', name: 'Selin Aydın' },
      { id: 'e4', name: 'Zeynep Arslan' },
    ],
  },
  {
    id: 'b3',
    name: 'Işıltı Güzellik Salonu',
    category: 'Güzellik Salonu',
    address: 'Cumhuriyet Mah. Gül Sok. No: 8, Esenyurt / İstanbul',
    phone: '0212 555 50 60',
    description: 'Cilt bakımı, kaş tasarımı, manikür ve pedikür hizmetleri.',
    rating: 4.7,
    workingHours: { start: '10:00', end: '18:00', days: [2, 3, 4, 5, 6] },
    employees: [{ id: 'e5', name: 'Elif Demir' }],
  },
  {
    id: 'b4',
    name: 'Usta Berber Salonu',
    category: 'Berber',
    address: 'İstiklal Cad. No: 210, Beyoğlu / İstanbul',
    phone: '0212 555 70 80',
    description: 'Çocuk tıraşı, damat tıraşı ve klasik ustura tıraşı.',
    rating: 4.5,
    workingHours: { start: '08:30', end: '19:30', days: WEEKDAYS_AND_SATURDAY },
    employees: [{ id: 'e6', name: 'Hasan Yıldız' }],
  },
];

export const sampleServices = [
  { id: 's1', businessId: 'b1', name: 'Saç Kesimi', duration: 30, price: 300 },
  { id: 's2', businessId: 'b1', name: 'Sakal Tıraşı', duration: 30, price: 150 },
  { id: 's3', businessId: 'b1', name: 'Saç + Sakal', duration: 60, price: 400 },
  { id: 's4', businessId: 'b2', name: 'Kadın Saç Kesimi', duration: 60, price: 600 },
  { id: 's5', businessId: 'b2', name: 'Fön', duration: 30, price: 250 },
  { id: 's6', businessId: 'b2', name: 'Saç Boyama', duration: 120, price: 1500 },
  { id: 's7', businessId: 'b3', name: 'Cilt Bakımı', duration: 60, price: 900 },
  { id: 's8', businessId: 'b3', name: 'Manikür', duration: 30, price: 350 },
  { id: 's9', businessId: 'b3', name: 'Kaş Tasarımı', duration: 30, price: 250 },
  { id: 's10', businessId: 'b4', name: 'Saç Kesimi', duration: 30, price: 250 },
  { id: 's11', businessId: 'b4', name: 'Çocuk Tıraşı', duration: 30, price: 200 },
];

// Demo hesaplar. Demo şifresi (123456) README'de de yazılıdır.
// Bu şifreler hafızaya kaydedilmeden önce özetlenir (hash), düz metin olarak saklanmaz.
export const sampleUsers = [
  {
    id: 'u1',
    name: 'Ali Yılmaz',
    email: 'musteri@akran.com',
    phone: '0532 111 22 33',
    password: '123456',
    role: 'customer',
  },
  {
    id: 'u2',
    name: 'Ahmet Usta',
    email: 'isletme@akran.com',
    phone: '0216 555 10 20',
    password: '123456',
    role: 'business',
    businessId: 'b1', // bu kullanıcı Makas Berber'in sahibidir
  },
];

// Takvimin boş görünmemesi için bugünden itibaren birkaç örnek randevu oluşturur
export function createSampleAppointments() {
  const today = getTodayKey();
  const tomorrow = addDays(today, 1);

  return [
    {
      id: 'a1', businessId: 'b1', businessName: 'Makas Berber', customerId: 'u1', customerName: 'Ali Yılmaz',
      serviceId: 's1', serviceName: 'Saç Kesimi', price: 300, employeeId: 'e1', employeeName: 'Ahmet Usta',
      date: tomorrow, startTime: '14:00', endTime: '14:30', status: 'approved',
    },
    {
      id: 'a2', businessId: 'b1', businessName: 'Makas Berber', customerId: 'u3', customerName: 'Mehmet Demir',
      serviceId: 's3', serviceName: 'Saç + Sakal', price: 400, employeeId: 'e1', employeeName: 'Ahmet Usta',
      date: tomorrow, startTime: '15:00', endTime: '16:00', status: 'pending',
    },
    {
      id: 'a3', businessId: 'b1', businessName: 'Makas Berber', customerId: 'u4', customerName: 'Can Öztürk',
      serviceId: 's2', serviceName: 'Sakal Tıraşı', price: 150, employeeId: 'e2', employeeName: 'Emre Kaya',
      date: tomorrow, startTime: '11:00', endTime: '11:30', status: 'pending',
    },
    {
      id: 'a4', businessId: 'b1', businessName: 'Makas Berber', customerId: 'u5', customerName: 'Burak Şahin',
      serviceId: 's1', serviceName: 'Saç Kesimi', price: 300, employeeId: 'e1', employeeName: 'Ahmet Usta',
      date: addDays(today, 2), startTime: '10:00', endTime: '10:30', status: 'approved',
    },
  ];
}
