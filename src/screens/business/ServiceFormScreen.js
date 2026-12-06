// Hizmet ekleme / düzenleme formu.
// route.params.service varsa düzenleme, yoksa yeni hizmet ekleme yapılır.

import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import AppInput from '../../components/AppInput';
import AppButton from '../../components/AppButton';
import { useAuth } from '../../context/AuthContext';
import { saveService } from '../../services/businessService';
import { colors, fontSizes } from '../../theme/colors';

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120]; // dakika

export default function ServiceFormScreen({ route, navigation }) {
  const { user } = useAuth();
  const existingService = route.params?.service;

  const [name, setName] = useState(existingService ? existingService.name : '');
  const [duration, setDuration] = useState(existingService ? existingService.duration : 30);
  const [price, setPrice] = useState(existingService ? String(existingService.price) : '');
  const [errors, setErrors] = useState({});

  // Başlığı duruma göre değiştir
  useEffect(() => {
    navigation.setOptions({ title: existingService ? 'Hizmeti Düzenle' : 'Yeni Hizmet' });
  }, [navigation, existingService]);

  async function handleSave() {
    const formErrors = {};
    if (name.trim().length < 2) formErrors.name = 'Hizmet adı en az 2 karakter olmalı.';
    if (!price || isNaN(Number(price)) || Number(price) <= 0) formErrors.price = 'Geçerli bir fiyat girin.';
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    await saveService({
      id: existingService ? existingService.id : undefined,
      businessId: user.businessId,
      name: name.trim(),
      duration,
      price: Number(price),
    });
    navigation.goBack();
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <AppInput label="Hizmet adı" value={name} onChangeText={setName} placeholder="Örn: Saç Kesimi" error={errors.name} />

        <Text style={styles.label}>Süre</Text>
        <View style={styles.durations}>
          {DURATION_OPTIONS.map((option) => (
            <Pressable
              key={option}
              onPress={() => setDuration(option)}
              style={[styles.chip, duration === option && styles.chipSelected]}
            >
              <Text style={[styles.chipText, duration === option && styles.chipTextSelected]}>{option} dk</Text>
            </Pressable>
          ))}
        </View>

        <AppInput label="Fiyat (₺)" value={price} onChangeText={setPrice} placeholder="Örn: 300" keyboardType="numeric" error={errors.price} />

        <AppButton title={existingService ? 'Değişiklikleri Kaydet' : 'Hizmeti Ekle'} onPress={handleSave} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16 },
  label: { fontSize: fontSizes.small, fontWeight: '600', color: colors.textSecondary, marginBottom: 8 },
  durations: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: fontSizes.normal, fontWeight: '600', color: colors.text },
  chipTextSelected: { color: colors.white },
});
