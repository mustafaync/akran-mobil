// İşletmeye gelen randevular: onaylama ve iptal etme

import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import AppointmentCard from '../../components/AppointmentCard';
import AppButton from '../../components/AppButton';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import {
  getBusinessAppointments,
  updateAppointmentStatus,
  sortAppointments,
} from '../../services/appointmentService';
import { getTodayKey } from '../../utils/dateUtils';
import { confirmAction } from '../../utils/alerts';
import { colors, fontSizes } from '../../theme/colors';

const FILTERS = [
  { key: 'pending', label: 'Onay bekleyen' },
  { key: 'approved', label: 'Onaylanan' },
  { key: 'cancelled', label: 'İptal' },
  { key: 'all', label: 'Tümü' },
];

export default function IncomingAppointmentsScreen({ navigation }) {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('pending');

  // Ekran her açıldığında (ve başka sekmeden geri dönüldüğünde) listeyi yeniden yükler.
  // useFocusEffect, React Navigation'ın bu iş için önerdiği hook'tur.
  const loadAppointments = useCallback(async () => {
    setAppointments(sortAppointments(await getBusinessAppointments(user.businessId)));
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadAppointments();
    }, [loadAppointments])
  );

  // Bugün ve sonrası randevular gösterilir (geçmişler Takvim ekranından görülebilir)
  const today = getTodayKey();
  const upcoming = appointments.filter((item) => item.date >= today);
  const filtered = filter === 'all' ? upcoming : upcoming.filter((item) => item.status === filter);
  const pendingCount = upcoming.filter((item) => item.status === 'pending').length;

  async function handleApprove(appointment) {
    await updateAppointmentStatus(appointment.id, 'approved');
    loadAppointments();
  }

  function handleCancel(appointment) {
    confirmAction('Randevuyu iptal et', `${appointment.customerName} adlı müşterinin randevusu iptal edilsin mi?`, async () => {
      await updateAppointmentStatus(appointment.id, 'cancelled');
      loadAppointments();
    });
  }

  return (
    <View style={styles.screen}>
      <View style={styles.filters}>
        {FILTERS.map((item) => (
          <Pressable
            key={item.key}
            onPress={() => setFilter(item.key)}
            style={[styles.chip, filter === item.key && styles.chipSelected]}
          >
            <Text style={[styles.chipText, filter === item.key && styles.chipTextSelected]}>
              {item.label}
              {item.key === 'pending' && pendingCount > 0 ? ` (${pendingCount})` : ''}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <AppointmentCard appointment={item} showCustomer>
            {item.status === 'pending' && (
              <AppButton title="Onayla" small style={styles.flexButton} onPress={() => handleApprove(item)} />
            )}
            {item.status !== 'cancelled' && (
              <AppButton title="İptal Et" variant="outline" small style={styles.flexButton} onPress={() => handleCancel(item)} />
            )}
          </AppointmentCard>
        )}
        ListEmptyComponent={<EmptyState icon="file-tray-outline" title="Bu listede randevu yok" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingTop: 16 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: fontSizes.small, fontWeight: '600', color: colors.textSecondary },
  chipTextSelected: { color: colors.white },
  list: { padding: 16 },
  flexButton: { flex: 1 },
});
