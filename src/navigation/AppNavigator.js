// Uygulamanın ekran yapısı (React Navigation)
// - Giriş yapılmamışsa: Giriş / Kayıt ekranları
// - Müşteri ise: alt menüde İşletmeler, Randevularım, Profil
// - İşletme sahibi ise: alt menüde Randevular, Takvim, Hizmetler, Çalışma Saatleri, Profil

import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import HomeScreen from '../screens/customer/HomeScreen';
import BusinessDetailScreen from '../screens/customer/BusinessDetailScreen';
import BookAppointmentScreen from '../screens/customer/BookAppointmentScreen';
import MyAppointmentsScreen from '../screens/customer/MyAppointmentsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import IncomingAppointmentsScreen from '../screens/business/IncomingAppointmentsScreen';
import DailyCalendarScreen from '../screens/business/DailyCalendarScreen';
import ServicesScreen from '../screens/business/ServicesScreen';
import ServiceFormScreen from '../screens/business/ServiceFormScreen';
import WorkingHoursScreen from '../screens/business/WorkingHoursScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Tüm başlık çubuklarında aynı görünüm
const headerOptions = {
  headerStyle: { backgroundColor: colors.white },
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: '700' },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal', // iOS'ta okun yanında önceki ekranın adı yazmasın
  headerBackAccessibilityLabel: 'Geri', // ekran okuyucular için
};

// Alt menüdeki her sekmenin ikonu
const TAB_ICONS = {
  HomeTab: 'storefront-outline',
  MyAppointments: 'calendar-outline',
  Profile: 'person-outline',
  Incoming: 'list-outline',
  Calendar: 'today-outline',
  ServicesTab: 'cut-outline',
  WorkingHours: 'time-outline',
};

function tabOptions({ route }) {
  return {
    ...headerOptions,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.textMuted,
    tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border },
    tabBarIcon: ({ color, size }) => <Ionicons name={TAB_ICONS[route.name]} size={size} color={color} />,
  };
}

// Müşteri: İşletmeler sekmesi içinde liste -> detay -> randevu al
function CustomerHomeStack() {
  return (
    <Stack.Navigator screenOptions={headerOptions}>
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'İşletmeler' }} />
      <Stack.Screen name="BusinessDetail" component={BusinessDetailScreen} options={{ title: 'İşletme Detayı' }} />
      <Stack.Screen name="BookAppointment" component={BookAppointmentScreen} options={{ title: 'Randevu Al' }} />
    </Stack.Navigator>
  );
}

function CustomerTabs() {
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="HomeTab" component={CustomerHomeStack} options={{ title: 'İşletmeler', headerShown: false }} />
      <Tab.Screen name="MyAppointments" component={MyAppointmentsScreen} options={{ title: 'Randevularım' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
    </Tab.Navigator>
  );
}

// İşletme: Hizmetler sekmesi içinde liste -> ekle/düzenle
function ServicesStack() {
  return (
    <Stack.Navigator screenOptions={headerOptions}>
      <Stack.Screen name="Services" component={ServicesScreen} options={{ title: 'Hizmetler' }} />
      <Stack.Screen name="ServiceForm" component={ServiceFormScreen} options={{ title: 'Hizmet' }} />
    </Stack.Navigator>
  );
}

function BusinessTabs() {
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Incoming" component={IncomingAppointmentsScreen} options={{ title: 'Randevular' }} />
      <Tab.Screen name="Calendar" component={DailyCalendarScreen} options={{ title: 'Takvim' }} />
      <Tab.Screen name="ServicesTab" component={ServicesStack} options={{ title: 'Hizmetler', headerShown: false }} />
      <Tab.Screen name="WorkingHours" component={WorkingHoursScreen} options={{ title: 'Saatler', headerTitle: 'Çalışma Saatleri' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={headerOptions}>
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Kayıt Ol' }} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, isLoading } = useAuth();

  // Veriler yüklenirken bekleme göstergesi
  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!user && <AuthStack />}
      {user && user.role === 'customer' && <CustomerTabs />}
      {user && user.role === 'business' && <BusinessTabs />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
});
