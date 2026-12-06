// Giriş, kayıt ve profil işlemleri.
// Şifreler düz metin olarak değil, tuzlanmış SHA-256 özeti olarak saklanır (bkz. passwordUtils.js).

import { KEYS, readData, saveData, removeData, createId } from './storage';
import { createSalt, hashPassword, verifyPassword } from '../utils/passwordUtils';

// Ekranlara şifre bilgisi gönderilmez
function withoutSecrets(user) {
  const { salt, passwordHash, password, ...publicUser } = user;
  return publicUser;
}

export async function login(email, password) {
  const users = (await readData(KEYS.users)) || [];
  const user = users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase());

  // Kullanıcı yoksa veya şifre eşleşmiyorsa aynı mesaj verilir (hangisinin yanlış olduğu söylenmez)
  if (!user || !(await verifyPassword(password, user))) {
    throw new Error('E-posta veya şifre hatalı.');
  }

  await saveData(KEYS.currentUserId, user.id);
  return withoutSecrets(user);
}

export async function register({ name, email, phone, password }) {
  const users = (await readData(KEYS.users)) || [];
  const emailExists = users.some((item) => item.email.toLowerCase() === email.trim().toLowerCase());

  if (emailExists) {
    throw new Error('Bu e-posta adresiyle kayıtlı bir hesap zaten var.');
  }

  // Uygulamadan kayıt olan herkes müşteri hesabı açar
  const salt = createSalt();
  const newUser = {
    id: createId('u'),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    role: 'customer',
    salt,
    passwordHash: await hashPassword(password, salt),
  };

  await saveData(KEYS.users, [...users, newUser]);
  await saveData(KEYS.currentUserId, newUser.id);
  return withoutSecrets(newUser);
}

// Uygulama açıldığında daha önce giriş yapmış kullanıcıyı bulur
export async function getCurrentUser() {
  const userId = await readData(KEYS.currentUserId);
  if (!userId) return null;

  const users = (await readData(KEYS.users)) || [];
  const user = users.find((item) => item.id === userId);
  return user ? withoutSecrets(user) : null;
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
  return withoutSecrets(updatedUsers.find((item) => item.id === userId));
}
