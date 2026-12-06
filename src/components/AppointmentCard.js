// Randevu bilgisini kart olarak gösterir. Müşteri ve işletme ekranlarında ortak kullanılır.
// "showCustomer" true ise müşteri adını, false ise işletme adını gösterir.
// Kartın altındaki butonlar "children" olarak dışarıdan verilir.

import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from './StatusBadge';
import { colors, fontSizes, radius } from '../theme/colors';
import { formatDateLong } from '../utils/dateUtils';

export default function AppointmentCard({ appointment, showCustomer = false, children }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {showCustomer ? appointment.customerName : appointment.businessName}
        </Text>
        <StatusBadge status={appointment.status} />
      </View>

      <Text style={styles.service}>
        {appointment.serviceName} · {appointment.price} ₺
      </Text>

      <View style={styles.row}>
        <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.info}>{formatDateLong(appointment.date)}</Text>
      </View>
      <View style={styles.row}>
        <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.info}>
          {appointment.startTime} - {appointment.endTime}
        </Text>
      </View>
      <View style={styles.row}>
        <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.info}>{appointment.employeeName}</Text>
      </View>

      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.large,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: fontSizes.medium,
    fontWeight: '700',
    color: colors.text,
  },
  service: {
    fontSize: fontSizes.normal,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
  },
  info: {
    fontSize: fontSizes.normal,
    color: colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
});
