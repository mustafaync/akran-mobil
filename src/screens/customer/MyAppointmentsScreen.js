// Müşterinin randevuları: yaklaşan ve geçmiş randevular, randevu iptali

import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import AppointmentCard from '../../components/AppointmentCard';
import AppButton from '../../components/AppButton';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import {
  getCustomerAppointments,
  updateAppointmentStatus,
  sortAppointments,
} from '../../services/appointmentService';
import { getTodayKey } from '../../utils/dateUtils';
import { confirmAction } from '../../utils/alerts';
import { colors, fontSizes, radius } from '../../theme/colors';

export default function MyAppointmentsScreen({ navigation }) {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming'); // "upcoming" veya "past"

  // Ekran her açıldığında (ve başka sekmeden geri dönüldüğünde) listeyi yeniden yükler.
  // useFocusEffect, React Navigation'ın bu iş için önerdiği hook'tur.
  const loadAppointments = useCallback(async () => {
    setAppointments(sortAppointments(await getCustomerAppointments(user.id)));
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadAppointments();
    }, [loadAppointments])
  );

  const today = getTodayKey();
  const upcoming = appointments.filter((item) => item.date >= today && item.status !== 'cancelled');
  const past = appointments.filter((item) => item.date < today || item.status === 'cancelled').reverse();
  const listToShow = activeTab === 'upcoming' ? upcoming : past;

  function handleCancel(appointment) {
    confirmAction(
      'Randevuyu iptal et',
      `${appointment.businessName} - ${appointment.startTime} randevusunu iptal etmek istiyor musunuz?`,
      async () => {
        await updateAppointmentStatus(appointment.id, 'cancelled');
        loadAppointments();
      }
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.tabs}>
        <TabButton label={`Yaklaşan (${upcoming.length})`} active={activeTab === 'upcoming'} onPress={() => setActiveTab('upcoming')} />
        <TabButton label={`Geçmiş / İptal (${past.length})`} active={activeTab === 'past'} onPress={() => setActiveTab('past')} />
      </View>

      <FlatList
        data={listToShow}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <AppointmentCard appointment={item}>
            {activeTab === 'upcoming' && (
              <AppButton title="İptal Et" variant="danger" small onPress={() => handleCancel(item)} />
            )}
          </AppointmentCard>
        )}
        ListEmptyComponent={
          activeTab === 'upcoming' ? (
            <View>
              <EmptyState title="Yaklaşan randevunuz yok" message="İşletmeler sekmesinden kolayca randevu alabilirsiniz." />
              <AppButton title="Randevu Al" onPress={() => navigation.navigate('HomeTab')} />
            </View>
          ) : (
            <EmptyState icon="time-outline" title="Geçmiş randevu bulunmuyor" />
          )
        }
      />
    </View>
  );
}

function TabButton({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.tab, active && styles.tabActive]}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  tabs: {
    flexDirection: 'row',
    margin: 16,
    marginBottom: 4,
    backgroundColor: colors.border,
    borderRadius: radius.normal,
    padding: 4,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: radius.small, alignItems: 'center' },
  tabActive: { backgroundColor: colors.white },
  tabText: { fontSize: fontSizes.small, fontWeight: '600', color: colors.textSecondary },
  tabTextActive: { color: colors.primary },
  list: { padding: 16 },
});
