// Giriş, kayıt ve profil işlemleri.
// NOT: Şifreler test amacıyla düz metin olarak saklanmaktadır. Gerçek sistemde
// şifreler sunucuda hash'lenerek (ör. bcrypt) saklanmalıdır.

import { KEYS, readData, saveData, removeData, createId } from './storage';

export async function login(email, password) {
  const users = (await readData(KEYS.users)) || [];
  const user = users.find(
    (item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password
  );

  if (!user) {
    throw new Error('E-posta veya şifre hatalı.');
  }

  await saveData(KEYS.currentUserId, user.id);
  return user;
}

export async function register({ name, email, phone, password }) {
  const users = (await readData(KEYS.users)) || [];
  const emailExists = users.some((item) => item.email.toLowerCase() === email.trim().toLowerCase());

  if (emailExists) {
    throw new Error('Bu e-posta adresiyle kayıtlı bir hesap zaten var.');
  }

  // Uygulamadan kayıt olan herkes müşteri hesabı açar
  const newUser = {
    id: createId('u'),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    password,
    role: 'customer',
  };

  await saveData(KEYS.users, [...users, newUser]);
  await saveData(KEYS.currentUserId, newUser.id);
  return newUser;
}

// Uygulama açıldığında daha önce giriş yapmış kullanıcıyı bulur
export async function getCurrentUser() {
  const userId = await readData(KEYS.currentUserId);
  if (!userId) return null;

  const users = (await readData(KEYS.users)) || [];
  return users.find((item) => item.id === userId) || null;
}

export async function logout() {
  await removeData(KEYS.currentUserId);
}

export async function updateProfile(userId, { name, phone }) {
  const users = (await readData(KEYS.users)) || [];
  const updatedUsers = users.map((item) =>
    item.id === userId ? { ...item, name: name.trim(), phone: phone.trim() } : item
  );
  await saveData(KEYS.users, updatedUsers);
  return updatedUsers.find((item) => item.id === userId);
}
