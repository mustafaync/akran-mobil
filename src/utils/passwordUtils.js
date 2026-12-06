// ŞİFRE GÜVENLİĞİ
// Şifreler telefonda düz metin olarak saklanmaz. Her kullanıcı için rastgele bir
// "tuz" (salt) üretilir ve şifre bu tuzla birlikte SHA-256 ile özetlenir (hash).
// Girişte kullanıcının yazdığı şifre aynı tuzla tekrar özetlenir ve karşılaştırılır.
// Not: Gerçek bir sunucuda bcrypt gibi daha yavaş algoritmalar tercih edilir.

import * as Crypto from 'expo-crypto';

// Her kullanıcıya özel rastgele tuz
export function createSalt() {
  return Crypto.randomUUID();
}

// Tuz + şifre metninin SHA-256 özetini döndürür (64 karakterlik onaltılık metin)
export async function hashPassword(password, salt) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, salt + password);
}

// Girilen şifre, kayıtlı özetle eşleşiyor mu?
export async function verifyPassword(password, user) {
  const hash = await hashPassword(password, user.salt);
  return hash === user.passwordHash;
}

// Düz şifreli bir kullanıcı kaydını özetlenmiş kayda çevirir
// (örnek veriler ve eski sürümden kalan kayıtlar için)
export async function secureUser(user) {
  if (!user.password) return user; // zaten güvenli

  const salt = createSalt();
  const passwordHash = await hashPassword(user.password, salt);
  const { password, ...rest } = user; // password alanını kayıttan çıkar
  return { ...rest, salt, passwordHash };
}
