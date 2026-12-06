import { useState } from 'react';
import { Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import AppInput from '../../components/AppInput';
import AppButton from '../../components/AppButton';
import { useAuth } from '../../context/AuthContext';
import { colors, fontSizes } from '../../theme/colors';

// Formdaki alanları kontrol eder, hatalı alanları { alanAdı: "mesaj" } olarak döndürür
function validateForm(form) {
  const errors = {};
  if (form.name.trim().length < 3) errors.name = 'Ad soyad en az 3 karakter olmalı.';
  if (!form.email.includes('@') || !form.email.includes('.')) errors.email = 'Geçerli bir e-posta girin.';
  if (form.phone.replace(/\D/g, '').length < 10) errors.phone = 'Telefon numarası en az 10 haneli olmalı.';
  if (form.password.length < 6) errors.password = 'Şifre en az 6 karakter olmalı.';
  if (form.password !== form.passwordAgain) errors.passwordAgain = 'Şifreler aynı değil.';
  return errors;
}

export default function RegisterScreen() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', passwordAgain: '' });
  const [errors, setErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Tek bir fonksiyonla bütün alanları güncelliyoruz
  function updateField(field, value) {
    setForm({ ...form, [field]: value });
  }

  async function handleRegister() {
    const formErrors = validateForm(form);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setErrorMessage('');
    setIsLoading(true);
    try {
      await register(form);
    } catch (error) {
      setErrorMessage(error.message);
      setIsLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.info}>Müşteri hesabı oluşturarak işletmelerden randevu alabilirsiniz.</Text>

        <AppInput label="Ad Soyad" value={form.name} onChangeText={(text) => updateField('name', text)} placeholder="Adınız Soyadınız" error={errors.name} />
        <AppInput label="E-posta" value={form.email} onChangeText={(text) => updateField('email', text)} placeholder="ornek@mail.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
        <AppInput label="Telefon" value={form.phone} onChangeText={(text) => updateField('phone', text)} placeholder="05xx xxx xx xx" keyboardType="phone-pad" error={errors.phone} />
        <AppInput label="Şifre" value={form.password} onChangeText={(text) => updateField('password', text)} placeholder="En az 6 karakter" secureTextEntry error={errors.password} />
        <AppInput label="Şifre (tekrar)" value={form.passwordAgain} onChangeText={(text) => updateField('passwordAgain', text)} placeholder="Şifrenizi tekrar girin" secureTextEntry error={errors.passwordAgain} />

        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

        <AppButton title="Kayıt Ol" onPress={handleRegister} loading={isLoading} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24 },
  info: { fontSize: fontSizes.normal, color: colors.textSecondary, marginBottom: 20 },
  error: { color: colors.danger, marginBottom: 12, fontSize: fontSizes.normal },
});
