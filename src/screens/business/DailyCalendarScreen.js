// Günlük randevu takvimi: seçilen günün randevularını çalışanlara göre gösterir

import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { getBusinessById } from '../../services/businessService';
import { getBusinessAppointments, sortAppointments } from '../../services/appointmentService';
import { isBusinessOpen } from '../../utils/appointmentUtils';
import { getTodayKey, addDays, formatDateLong } from '../../utils/dateUtils';
import { colors, fontSizes, radius } from '../../theme/colors';

export default function DailyCalendarScreen({ navigation }) {
  const { user } = useAuth();
  const [business, setBusiness] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState(getTodayKey());

  useEffect(() => {
    async function loadData() {
      setBusiness(await getBusinessById(user.businessId));
      setAppointments(sortAppointments(await getBusinessAppointments(user.businessId)));
    }
    loadData();
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation, user.businessId]);

  if (!business) return null;

  // Seçili günün iptal edilmemiş randevuları
  const dayAppointments = appointments.filter((item) => item.date === selectedDate && item.status !== 'cancelled');
  const isOpen = isBusinessOpen(business.workingHours, selectedDate);

  return (
    <View style={styles.screen}>
      {/* Gün değiştirme çubuğu */}
      <View style={styles.dateBar}>
        <Pressable onPress={() => setSelectedDate(addDays(selectedDate, -1))} style={styles.arrow} accessibilityLabel="Önceki gün">
          <Ionicons name="chevron-back" size={22} color={colors.primary} />
        </Pressable>
        <View style={styles.dateCenter}>
          <Text style={styles.dateText}>{formatDateLong(selectedDate)}</Text>
          {selectedDate !== getTodayKey() && (
            <Pressable onPress={() => setSelectedDate(getTodayKey())}>
              <Text style={styles.todayLink}>Bugüne dön</Text>
            </Pressable>
          )}
        </View>
        <Pressable onPress={() => setSelectedDate(addDays(selectedDate, 1))} style={styles.arrow} accessibilityLabel="Sonraki gün">
          <Ionicons name="chevron-forward" size={22} color={colors.primary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summary}>
          <Text style={styles.summaryText}>
            {isOpen ? `Çalışma saatleri: ${business.workingHours.start} - ${business.workingHours.end}` : 'İşletme bu gün kapalı'}
          </Text>
          <Text style={styles.summaryCount}>{dayAppointments.length} randevu</Text>
        </View>

        {/* Her çalışan için ayrı bölüm */}
        {business.employees.map((employee) => {
          const employeeAppointments = dayAppointments.filter((item) => item.employeeId === employee.id);
          return (
            <View key={employee.id} style={styles.employeeSection}>
              <Text style={styles.employeeName}>
                <Ionicons name="person-circle-outline" size={18} color={colors.primary} /> {employee.name}
              </Text>

              {employeeAppointments.length === 0 && <Text style={styles.emptyText}>Randevu yok</Text>}

              {employeeAppointments.map((item) => (
                <View key={item.id} style={styles.timeRow}>
                  <View style={styles.timeColumn}>
                    <Text style={styles.time}>{item.startTime}</Text>
                    <Text style={styles.timeEnd}>{item.endTime}</Text>
                  </View>
                  <View style={[styles.block, item.status === 'pending' && styles.blockPending]}>
                    <Text style={styles.customer}>{item.customerName}</Text>
                    <Text style={styles.service}>{item.serviceName}</Text>
                    <StatusBadge status={item.status} />
                  </View>
                </View>
              ))}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  dateBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  arrow: { padding: 8 },
  dateCenter: { flex: 1, alignItems: 'center' },
  dateText: { fontSize: fontSizes.medium, fontWeight: '700', color: colors.text },
  todayLink: { fontSize: fontSizes.small, color: colors.primary, fontWeight: '600', marginTop: 2 },
  content: { padding: 16 },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.primaryBg,
    padding: 12,
    borderRadius: radius.normal,
    marginBottom: 16,
  },
  summaryText: { fontSize: fontSizes.small, color: colors.textSecondary, flex: 1 },
  summaryCount: { fontSize: fontSizes.normal, fontWeight: '700', color: colors.primary },
  employeeSection: {
    backgroundColor: colors.white,
    borderRadius: radius.large,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  employeeName: { fontSize: fontSizes.medium, fontWeight: '700', color: colors.text, marginBottom: 10 },
  emptyText: { fontSize: fontSizes.normal, color: colors.textMuted },
  timeRow: { flexDirection: 'row', marginBottom: 10, gap: 12 },
  timeColumn: { width: 48, alignItems: 'flex-end' },
  time: { fontSize: fontSizes.normal, fontWeight: '700', color: colors.text },
  timeEnd: { fontSize: fontSizes.small, color: colors.textMuted },
  block: {
    flex: 1,
    backgroundColor: colors.primaryBg,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    borderRadius: radius.small,
    padding: 10,
    gap: 4,
  },
  blockPending: { backgroundColor: colors.warningSoft, borderLeftColor: colors.warning },
  customer: { fontSize: fontSizes.normal, fontWeight: '700', color: colors.text },
  service: { fontSize: fontSizes.small, color: colors.textSecondary },
});
