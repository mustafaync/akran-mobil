// İşletmenin hizmet listesi: ekleme, düzenleme, silme

import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/AppButton';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { getServicesByBusiness, deleteService } from '../../services/businessService';
import { confirmAction } from '../../utils/alerts';
import { colors, fontSizes, radius } from '../../theme/colors';

export default function ServicesScreen({ navigation }) {
  const { user } = useAuth();
  const [services, setServices] = useState([]);

  // Ekran her açıldığında (ve başka sekmeden geri dönüldüğünde) listeyi yeniden yükler.
  // useFocusEffect, React Navigation'ın bu iş için önerdiği hook'tur.
  const loadServices = useCallback(async () => {
    setServices(await getServicesByBusiness(user.businessId));
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadServices();
    }, [loadServices])
  );

  function handleDelete(service) {
    confirmAction('Hizmeti sil', `"${service.name}" hizmeti silinsin mi?`, async () => {
      await deleteService(service.id);
      loadServices();
    });
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={services}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>
                {item.duration} dakika · {item.price} ₺
              </Text>
            </View>
            <Pressable
              onPress={() => navigation.navigate('ServiceForm', { service: item })}
              style={styles.iconButton}
              accessibilityLabel={`${item.name} düzenle`}
            >
              <Ionicons name="create-outline" size={22} color={colors.primary} />
            </Pressable>
            <Pressable onPress={() => handleDelete(item)} style={styles.iconButton} accessibilityLabel={`${item.name} sil`}>
              <Ionicons name="trash-outline" size={22} color={colors.danger} />
            </Pressable>
          </View>
        )}
        ListEmptyComponent={<EmptyState icon="cut-outline" title="Henüz hizmet eklenmedi" />}
      />
      <View style={styles.footer}>
        <AppButton title="+ Yeni Hizmet Ekle" onPress={() => navigation.navigate('ServiceForm', {})} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.normal,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  info: { flex: 1 },
  name: { fontSize: fontSizes.medium, fontWeight: '600', color: colors.text },
  meta: { fontSize: fontSizes.normal, color: colors.textSecondary, marginTop: 2 },
  iconButton: { padding: 8 },
  footer: { padding: 16, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
});
