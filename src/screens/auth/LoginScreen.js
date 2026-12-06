import { useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppInput from '../../components/AppInput';
import AppButton from '../../components/AppButton';
import { useAuth } from '../../context/AuthContext';
import { colors, fontSizes, radius } from '../../theme/colors';

// Sunumda hızlı giriş yapabilmek için demo hesaplar
const DEMO_ACCOUNTS = [
  { label: 'Müşteri', email: 'musteri@akran.com', password: '123456' },
  { label: 'İşletme', email: 'isletme@akran.com', password: '123456' },
];

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin() {
    // Basit form kontrolü
    if (!email.trim() || !password) {
      setErrorMessage('Lütfen e-posta ve şifrenizi girin.');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);
    try {
      await login(email, password);
      // Giriş başarılı olunca AppNavigator kullanıcının rolüne göre ekranı kendisi değiştirir
    } catch (error) {
      setErrorMessage(error.message);
      setIsLoading(false);
    }
  }

  function fillDemoAccount(account) {
    setEmail(account.email);
    setPassword(account.password);
    setErrorMessage('');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.logoArea}>
            <Image source={require('../../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
            <Text style={styles.appName}>AKRAN</Text>
            <Text style={styles.slogan}>Akıllı · Kolay · Randevu</Text>
          </View>

          <Text style={styles.title}>Giriş Yap</Text>

          <AppInput
            label="E-posta"
            value={email}
            onChangeText={setEmail}
            placeholder="ornek@mail.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <AppInput
            label="Şifre"
            value={password}
            onChangeText={setPassword}
            placeholder="Şifreniz"
            secureTextEntry
          />

          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

          <AppButton title="Giriş Yap" onPress={handleLogin} loading={isLoading} />

          <Pressable onPress={() => navigation.navigate('Register')} style={styles.linkArea}>
            <Text style={styles.linkText}>
              Hesabınız yok mu? <Text style={styles.link}>Kayıt olun</Text>
            </Text>
          </Pressable>

          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>Demo hesaplar (şifre: 123456)</Text>
            <View style={styles.demoButtons}>
              {DEMO_ACCOUNTS.map((account) => (
                <AppButton
                  key={account.email}
                  title={account.label}
                  variant="outline"
                  small
                  style={styles.demoButton}
                  onPress={() => fillDemoAccount(account)}
                />
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: 24, flexGrow: 1, justifyContent: 'center' },
  logoArea: { alignItems: 'center', marginBottom: 28 },
  logo: { width: 96, height: 88 },
  appName: { fontSize: fontSizes.title + 4, fontWeight: '800', color: colors.text, marginTop: 8, letterSpacing: 2 },
  slogan: { fontSize: fontSizes.normal, color: colors.primary, fontWeight: '600', marginTop: 4 },
  title: { fontSize: fontSizes.large, fontWeight: '700', color: colors.text, marginBottom: 16 },
  error: { color: colors.danger, marginBottom: 12, fontSize: fontSizes.normal },
  linkArea: { marginTop: 18, alignItems: 'center' },
  linkText: { color: colors.textSecondary, fontSize: fontSizes.normal },
  link: { color: colors.primary, fontWeight: '700' },
  demoBox: {
    marginTop: 28,
    padding: 14,
    borderRadius: radius.normal,
    backgroundColor: colors.primaryBg,
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  demoTitle: { fontSize: fontSizes.small, color: colors.textSecondary, textAlign: 'center', marginBottom: 10 },
  demoButtons: { flexDirection: 'row', gap: 10 },
  demoButton: { flex: 1 },
});
