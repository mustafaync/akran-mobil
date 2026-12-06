// Profil ekranı (müşteri ve işletme ortak kullanır): bilgileri düzenleme ve çıkış

import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';
import { getBusinessById } from '../services/businessService';
import { resetAllData } from '../services/storage';
import { confirmAction, showMessage } from '../utils/alerts';
import { colors, fontSizes, radius } from '../theme/colors';

export default function ProfileScreen() {
  const { user, updateProfile, logout } = useAuth();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [businessName, setBusinessName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // İşletme sahibi ise işletmenin adını göster
  useEffect(() => {
    async function loadBusiness() {
      if (user.role === 'business') {
        const business = await getBusinessById(user.businessId);
        setBusinessName(business ? business.name : '');
      }
    }
    loadBusiness();
  }, [user]);

  async function handleSave() {
    if (name.trim().length < 3) {
      showMessage('Eksik bilgi', 'Ad soyad en az 3 karakter olmalı.');
      return;
    }
    setIsSaving(true);
    await updateProfile({ name, phone });
    setIsSaving(false);
    showMessage('Kaydedildi', 'Profil bilgileriniz güncellendi.');
  }

  function handleLogout() {
    confirmAction('Çıkış yap', 'Hesabınızdan çıkmak istiyor musunuz?', logout);
  }

  function handleReset() {
    confirmAction(
      'Demo verilerini sıfırla',
      'Tüm randevular ve değişiklikler silinip örnek veriler yeniden yüklenecek.',
      async () => {
        await resetAllData();
        await logout();
      }
    );
  }

  return (
    // Klavye açıldığında alanların klavyenin altında kalmaması için
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.name.charAt(0)}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
            <View style={styles.roleRow}>
              <Ionicons name={user.role === 'business' ? 'storefront-outline' : 'person-outline'} size={14} color={colors.primary} />
              <Text style={styles.role}>
                {user.role === 'business' ? `İşletme sahibi · ${businessName}` : 'Müşteri'}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Profil Bilgileri</Text>
        <AppInput label="Ad Soyad" value={name} onChangeText={setName} />
        <AppInput label="Telefon" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <AppInput label="E-posta" value={user.email} editable={false} style={styles.disabledInput} />
        <AppButton title="Kaydet" onPress={handleSave} loading={isSaving} />

        <View style={styles.bottomButtons}>
          <AppButton title="Çıkış Yap" variant="outline" onPress={handleLogout} />
          <AppButton title="Demo verilerini sıfırla" variant="danger" small onPress={handleReset} />
        </View>

        <Text style={styles.note}>
          Bu sürümde veriler test amaçlı olarak telefonun hafızasında (AsyncStorage) saklanmaktadır.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16 },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.large,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.white, fontSize: fontSizes.large, fontWeight: '700' },
  userInfo: { flex: 1 },
  userName: { fontSize: fontSizes.medium, fontWeight: '700', color: colors.text },
  userEmail: { fontSize: fontSizes.normal, color: colors.textSecondary, marginTop: 2 },
  roleRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  role: { fontSize: fontSizes.small, color: colors.primary, fontWeight: '600' },
  sectionTitle: { fontSize: fontSizes.medium, fontWeight: '700', color: colors.text, marginTop: 24, marginBottom: 12 },
  disabledInput: { opacity: 0.6 },
  bottomButtons: { marginTop: 28, gap: 12 },
  note: { fontSize: fontSizes.small, color: colors.textMuted, textAlign: 'center', marginTop: 20 },
});
