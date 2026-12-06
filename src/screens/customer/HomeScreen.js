// Müşteri ana ekranı: işletmeleri listeler, arama ve kategoriye göre filtreleme yapar

import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getBusinesses } from '../../services/businessService';
import { useAuth } from '../../context/AuthContext';
import EmptyState from '../../components/EmptyState';
import { colors, fontSizes, radius } from '../../theme/colors';

const CATEGORIES = ['Tümü', 'Berber', 'Kuaför', 'Güzellik Salonu'];

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tümü');

  // Ekran açıldığında işletmeleri yükle
  useEffect(() => {
    async function loadBusinesses() {
      setBusinesses(await getBusinesses());
    }
    loadBusinesses();
  }, []);

  // Arama metni ve kategoriye göre listeyi süz
  const filteredBusinesses = businesses.filter((business) => {
    const matchesCategory = selectedCategory === 'Tümü' || business.category === selectedCategory;
    const search = searchText.trim().toLocaleLowerCase('tr');
    const matchesSearch =
      search === '' ||
      business.name.toLocaleLowerCase('tr').includes(search) ||
      business.address.toLocaleLowerCase('tr').includes(search);
    return matchesCategory && matchesSearch;
  });

  function renderBusiness({ item }) {
    return (
      <Pressable
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
        onPress={() => navigation.navigate('BusinessDetail', { businessId: item.id })}
      >
        <View style={styles.iconBox}>
          <Ionicons name={item.category === 'Berber' ? 'cut' : 'sparkles'} size={24} color={colors.primary} />
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.businessName}>{item.name}</Text>
          <Text style={styles.category}>{item.category}</Text>
          <Text style={styles.address} numberOfLines={1}>{item.address}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="star" size={14} color={colors.warning} />
            <Text style={styles.meta}>{item.rating}</Text>
            <Ionicons name="time-outline" size={14} color={colors.textSecondary} style={styles.metaIcon} />
            <Text style={styles.meta}>
              {item.workingHours.start} - {item.workingHours.end}
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </Pressable>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={filteredBusinesses}
      keyExtractor={(item) => item.id}
      renderItem={renderBusiness}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View>
          <Text style={styles.greeting}>Merhaba, {user.name.split(' ')[0]} 👋</Text>
          <Text style={styles.subtitle}>Bugün hangi hizmet için randevu almak istersiniz?</Text>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="İşletme veya semt ara"
              placeholderTextColor={colors.textMuted}
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>

          <View style={styles.categories}>
            {CATEGORIES.map((category) => (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[styles.chip, selectedCategory === category && styles.chipSelected]}
              >
                <Text style={[styles.chipText, selectedCategory === category && styles.chipTextSelected]}>{category}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      }
      ListEmptyComponent={<EmptyState icon="search-outline" title="İşletme bulunamadı" message="Farklı bir arama deneyin." />}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16 },
  greeting: { fontSize: fontSizes.large, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: fontSizes.normal, color: colors.textSecondary, marginTop: 4, marginBottom: 16 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.normal,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: fontSizes.normal, color: colors.text },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, marginBottom: 16 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: fontSizes.small, color: colors.textSecondary, fontWeight: '600' },
  chipTextSelected: { color: colors.white },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.large,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  pressed: { opacity: 0.8 },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: radius.normal,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: { flex: 1 },
  businessName: { fontSize: fontSizes.medium, fontWeight: '700', color: colors.text },
  category: { fontSize: fontSizes.small, color: colors.primary, fontWeight: '600', marginTop: 2 },
  address: { fontSize: fontSizes.small, color: colors.textSecondary, marginTop: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
  metaIcon: { marginLeft: 10 },
  meta: { fontSize: fontSizes.small, color: colors.textSecondary },
});
