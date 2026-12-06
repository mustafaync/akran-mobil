// Çalışma saatlerini belirleme: açılış/kapanış saati ve açık günler

import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/AppButton';
import { useAuth } from '../../context/AuthContext';
import { getBusinessById, updateWorkingHours } from '../../services/businessService';
import { timeToMinutes, minutesToTime, getDayName } from '../../utils/dateUtils';
import { showMessage } from '../../utils/alerts';
import { colors, fontSizes, radius } from '../../theme/colors';

const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Pazartesi'den Pazar'a
const STEP = 30; // saatler 30'ar dakika artıp azalır

export default function WorkingHoursScreen() {
  const { user } = useAuth();
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('19:00');
  const [openDays, setOpenDays] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function loadHours() {
      const business = await getBusinessById(user.businessId);
      setStartTime(business.workingHours.start);
      setEndTime(business.workingHours.end);
      setOpenDays(business.workingHours.days);
    }
    loadHours();
  }, [user.businessId]);

  // Saati 30 dakika ileri/geri alır (00:00 - 24:00 arasında kalır)
  function changeTime(time, direction) {
    const newMinutes = timeToMinutes(time) + direction * STEP;
    if (newMinutes < 0 || newMinutes > 24 * 60 - STEP) return time;
    return minutesToTime(newMinutes);
  }

  function toggleDay(day) {
    if (openDays.includes(day)) {
      setOpenDays(openDays.filter((item) => item !== day));
    } else {
      setOpenDays([...openDays, day]);
    }
  }

  async function handleSave() {
    if (timeToMinutes(startTime) >= timeToMinutes(endTime)) {
      showMessage('Hatalı saat', 'Kapanış saati açılış saatinden sonra olmalıdır.');
      return;
    }
    if (openDays.length === 0) {
      showMessage('Gün seçilmedi', 'En az bir çalışma günü seçmelisiniz.');
      return;
    }
    setIsSaving(true);
    await updateWorkingHours(user.businessId, { start: startTime, end: endTime, days: openDays });
    setIsSaving(false);
    showMessage('Kaydedildi', 'Çalışma saatleri güncellendi. Müşteriler artık yeni saatlere göre randevu alabilir.');
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Saatler</Text>
      <View style={styles.card}>
        <TimeStepper label="Açılış" time={startTime} onMinus={() => setStartTime(changeTime(startTime, -1))} onPlus={() => setStartTime(changeTime(startTime, 1))} />
        <View style={styles.divider} />
        <TimeStepper label="Kapanış" time={endTime} onMinus={() => setEndTime(changeTime(endTime, -1))} onPlus={() => setEndTime(changeTime(endTime, 1))} />
      </View>

      <Text style={styles.sectionTitle}>Açık günler</Text>
      <View style={styles.card}>
        {WEEK_ORDER.map((day) => {
          const isOpen = openDays.includes(day);
          return (
            <Pressable key={day} onPress={() => toggleDay(day)} style={styles.dayRow}>
              <Text style={styles.dayName}>{getDayName(day)}</Text>
              <View style={styles.dayStatus}>
                <Text style={[styles.dayStatusText, !isOpen && styles.closedText]}>{isOpen ? 'Açık' : 'Kapalı'}</Text>
                <Ionicons name={isOpen ? 'checkbox' : 'square-outline'} size={24} color={isOpen ? colors.primary : colors.textMuted} />
              </View>
            </Pressable>
          );
        })}
      </View>

      <AppButton title="Kaydet" onPress={handleSave} loading={isSaving} style={styles.saveButton} />
    </ScrollView>
  );
}

function TimeStepper({ label, time, onMinus, onPlus }) {
  return (
    <View style={styles.stepperRow}>
      <Text style={styles.stepperLabel}>{label}</Text>
      <View style={styles.stepper}>
        <Pressable onPress={onMinus} style={styles.stepButton} accessibilityLabel={`${label} saatini azalt`}>
          <Ionicons name="remove" size={20} color={colors.primary} />
        </Pressable>
        <Text style={styles.time}>{time}</Text>
        <Pressable onPress={onPlus} style={styles.stepButton} accessibilityLabel={`${label} saatini artır`}>
          <Ionicons name="add" size={20} color={colors.primary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16 },
  sectionTitle: { fontSize: fontSizes.medium, fontWeight: '700', color: colors.text, marginBottom: 10, marginTop: 8 },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.large,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  divider: { height: 1, backgroundColor: colors.border },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  stepperLabel: { fontSize: fontSizes.normal, fontWeight: '600', color: colors.text },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  time: { fontSize: fontSizes.large, fontWeight: '700', color: colors.text, minWidth: 64, textAlign: 'center' },
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.background,
  },
  dayName: { fontSize: fontSizes.normal, color: colors.text },
  dayStatus: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dayStatusText: { fontSize: fontSizes.small, color: colors.primary, fontWeight: '600' },
  closedText: { color: colors.textMuted },
  saveButton: { marginTop: 4 },
});
