// İşletme ve hizmet verileriyle ilgili işlemler

import { KEYS, readData, saveData, createId } from './storage';

export async function getBusinesses() {
  return (await readData(KEYS.businesses)) || [];
}

export async function getBusinessById(businessId) {
  const businesses = await getBusinesses();
  return businesses.find((item) => item.id === businessId) || null;
}

export async function getServicesByBusiness(businessId) {
  const services = (await readData(KEYS.services)) || [];
  return services.filter((item) => item.businessId === businessId);
}

// Hizmet ekler veya günceller. id varsa günceller, yoksa yeni hizmet ekler.
export async function saveService(service) {
  const services = (await readData(KEYS.services)) || [];

  if (service.id) {
    const updated = services.map((item) => (item.id === service.id ? { ...item, ...service } : item));
    await saveData(KEYS.services, updated);
  } else {
    await saveData(KEYS.services, [...services, { ...service, id: createId('s') }]);
  }
}

export async function deleteService(serviceId) {
  const services = (await readData(KEYS.services)) || [];
  await saveData(KEYS.services, services.filter((item) => item.id !== serviceId));
}

// Çalışma saatlerini günceller: { start: "09:00", end: "19:00", days: [1,2,3,4,5,6] }
export async function updateWorkingHours(businessId, workingHours) {
  const businesses = await getBusinesses();
  const updated = businesses.map((item) => (item.id === businessId ? { ...item, workingHours } : item));
  await saveData(KEYS.businesses, updated);
}
