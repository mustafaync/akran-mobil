// İşletmenin bilgilerini ve verdiği hizmetleri gösterir

import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/AppButton';
import { getBusinessById, getServicesByBusiness } from '../../services/businessService';
import { getDayName } from '../../utils/dateUtils';
import { colors, fontSizes, radius } from '../../theme/colors';

// [1,2,3,4,5,6] -> "Pazartesi, Salı, ... Cumartesi"
function formatOpenDays(days) {
  const orderedDays = [1, 2, 3, 4, 5, 6, 0].filter((day) => days.includes(day)); // Pazartesiden başlat
  return orderedDays.map((day) => getDayName(day)).join(', ');
}

export default function BusinessDetailScreen({ route, navigation }) {
  const { businessId } = route.params;
  const [business, setBusiness] = useState(null);
  const [services, setServices] = useState([]);

  // Ekrana her dönüldüğünde verileri yenile (işletme bilgisi değişmiş olabilir)
  useEffect(() => {
    async function loadData() {
      setBusiness(await getBusinessById(businessId));
      setServices(await getServicesByBusiness(businessId));
    }
    loadData();
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [businessId, navigation]);

  if (!business) {
    return <ActivityIndicator style={styles.loading} color={colors.primary} />;
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <Text style={styles.name}>{business.name}</Text>
        <Text style={styles.category}>{business.category}</Text>
        <Text style={styles.description}>{business.description}</Text>

        <InfoRow icon="location-outline" text={business.address} />
        <InfoRow icon="call-outline" text={business.phone} />
        <InfoRow icon="time-outline" text={`${business.workingHours.start} - ${business.workingHours.end}`} />
        <InfoRow icon="calendar-outline" text={formatOpenDays(business.workingHours.days)} />
        <InfoRow icon="people-outline" text={business.employees.map((employee) => employee.name).join(', ')} />
      </View>

      <Text style={styles.sectionTitle}>Hizmetler</Text>

      {services.length === 0 && <Text style={styles.empty}>Bu işletme henüz hizmet eklememiş.</Text>}

      {services.map((service) => (
        <View key={service.id} style={styles.serviceCard}>
          <View style={styles.serviceInfo}>
            <Text style={styles.serviceName}>{service.name}</Text>
            <Text style={styles.serviceMeta}>
              {service.duration} dk · {service.price} ₺
            </Text>
          </View>
          <AppButton
            title="Randevu Al"
            small
            onPress={() => navigation.navigate('BookAppointment', { businessId: business.id, serviceId: service.id })}
          />
        </View>
      ))}
    </ScrollView>
  );
}

function InfoRow({ icon, text }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: 40 },
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16 },
  headerCard: {
    backgroundColor: colors.white,
    borderRadius: radius.large,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  name: { fontSize: fontSizes.title - 2, fontWeight: '800', color: colors.text },
  category: { fontSize: fontSizes.normal, color: colors.primary, fontWeight: '600', marginTop: 2 },
  description: { fontSize: fontSizes.normal, color: colors.textSecondary, marginTop: 10, marginBottom: 8, lineHeight: 21 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 8 },
  infoText: { flex: 1, fontSize: fontSizes.normal, color: colors.text },
  sectionTitle: { fontSize: fontSizes.large, fontWeight: '700', color: colors.text, marginTop: 24, marginBottom: 12 },
  empty: { color: colors.textSecondary, fontSize: fontSizes.normal },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.normal,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  serviceInfo: { flex: 1 },
  serviceName: { fontSize: fontSizes.medium, fontWeight: '600', color: colors.text },
  serviceMeta: { fontSize: fontSizes.normal, color: colors.textSecondary, marginTop: 2 },
});
