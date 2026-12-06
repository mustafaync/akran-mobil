// AsyncStorage: telefonun kalıcı hafızasında anahtar-değer olarak veri saklar.
// Biz verileri JSON metnine çevirip saklıyor, okurken tekrar diziye çeviriyoruz.

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  sampleBusinesses,
  sampleServices,
  sampleUsers,
  createSampleAppointments,
} from '../data/sampleData';

export const KEYS = {
  users: 'akran_users',
  businesses: 'akran_businesses',
  services: 'akran_services',
  appointments: 'akran_appointments',
  currentUserId: 'akran_current_user_id',
  initialized: 'akran_initialized',
};

export async function readData(key) {
  const text = await AsyncStorage.getItem(key);
  return text ? JSON.parse(text) : null;
}

export async function saveData(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function removeData(key) {
  await AsyncStorage.removeItem(key);
}

// Uygulama ilk kez açıldığında örnek verileri hafızaya yazar
export async function initializeData() {
  const isInitialized = await readData(KEYS.initialized);
  if (isInitialized) return;

  await saveData(KEYS.users, sampleUsers);
  await saveData(KEYS.businesses, sampleBusinesses);
  await saveData(KEYS.services, sampleServices);
  await saveData(KEYS.appointments, createSampleAppointments());
  await saveData(KEYS.initialized, true);
}

// Profil ekranındaki "Demo verilerini sıfırla" butonu için
export async function resetAllData() {
  await AsyncStorage.multiRemove(Object.values(KEYS));
  await initializeData();
}

// Basit benzersiz kimlik üretir: "a_1733490000000_123"
export function createId(prefix) {
  return prefix + '_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
}
