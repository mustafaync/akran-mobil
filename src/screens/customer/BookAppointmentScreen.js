// RANDEVU ALMA EKRANI
// Adımlar: 1) Çalışan seç  2) Tarih seç  3) Boş saat seç  4) Onayla
// Dolu saatler gri görünür. Dolu saate dokunulursa en yakın boş saatler önerilir.

import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/AppButton';
import { useAuth } from '../../context/AuthContext';
import { getBusinessById, getServicesByBusiness } from '../../services/businessService';
import { getAllAppointments, createAppointment } from '../../services/appointmentService';
import {
  getTimeSlots,
  suggestAlternativeTimes,
  findNextAvailableDay,
  isBusinessOpen,
  calculateEndTime,
} from '../../utils/appointmentUtils';
import {
  getNextDays,
  getTodayKey,
  getCurrentMinutes,
  getShortDayName,
  formatDateShort,
  formatDateLong,
} from '../../utils/dateUtils';
import { showMessage } from '../../utils/alerts';
import { colors, fontSizes, radius } from '../../theme/colors';

const DAYS_TO_SHOW = 14; // önümüzdeki 14 gün listelenir

export default function BookAppointmentScreen({ route, navigation }) {
  const { businessId, serviceId } = route.params;
  const { user } = useAuth();

  const [business, setBusiness] = useState(null);
  const [service, setService] = useState(null);
  const [appointments, setAppointments] = useState([]);

  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedDate, setSelectedDate] = useState(getTodayKey());
  const [selectedTime, setSelectedTime] = useState(null);
  const [suggestions, setSuggestions] = useState([]); // dolu saate dokunulunca önerilen saatler
  const [isSaving, setIsSaving] = useState(false);

  // İşletme, hizmet ve mevcut randevuları yükle
  useEffect(() => {
    async function loadData() {
      const businessData = await getBusinessById(businessId);
      const serviceList = await getServicesByBusiness(businessId);
      setBusiness(businessData);
      setService(serviceList.find((item) => item.id === serviceId));
      setSelectedEmployee(businessData.employees[0]);
      setAppointments(await getAllAppointments());
    }
    loadData();
  }, [businessId, serviceId]);

  if (!business || !service || !selectedEmployee) {
    return <ActivityIndicator style={styles.loading} color={colors.primary} />;
  }

  // Seçili çalışan ve gün için saatleri hesapla (her render'da güncel hesaplanır)
  const slotOptions = {
    workingHours: business.workingHours,
    serviceDuration: service.duration,
    employeeId: selectedEmployee.id,
    date: selectedDate,
    appointments,
    todayKey: getTodayKey(),
    currentMinutes: getCurrentMinutes(),
  };
  const slots = getTimeSlots(slotOptions);
  const availableTimes = slots.filter((slot) => slot.available).map((slot) => slot.time);
  const isClosed = !isBusinessOpen(business.workingHours, selectedDate);

  // O gün hiç boş saat yoksa bir sonraki uygun günü bul
  const nextAvailable = availableTimes.length === 0 ? findNextAvailableDay(slotOptions) : null;

  function selectEmployee(employee) {
    setSelectedEmployee(employee);
    setSelectedTime(null);
    setSuggestions([]);
  }

  function selectDate(date) {
    setSelectedDate(date);
    setSelectedTime(null);
    setSuggestions([]);
  }

  function handleSlotPress(slot) {
    if (slot.available) {
      setSelectedTime(slot.time);
      setSuggestions([]);
    } else if (slot.reason === 'full') {
      // Dolu saat seçilemez, yerine en yakın boş saatler önerilir
      setSelectedTime(null);
      setSuggestions(suggestAlternativeTimes(availableTimes, slot.time, 3));
    }
  }

  async function handleConfirm() {
    setIsSaving(true);
    try {
      await createAppointment({
        customer: user,
        business,
        service,
        employee: selectedEmployee,
        date: selectedDate,
        startTime: selectedTime,
      });
      showMessage('Randevu talebiniz alındı', 'İşletme onayladığında randevunuzun durumu "Onaylandı" olarak görünecek.');
      navigation.popToTop(); // İşletmeler listesine dön
      navigation.getParent().navigate('MyAppointments');
    } catch (error) {
      // Örn: saat bu arada başka biri tarafından alındıysa
      showMessage('Randevu oluşturulamadı', error.message);
      setAppointments(await getAllAppointments()); // saatleri güncelle
      setSelectedTime(null);
    }
    setIsSaving(false);
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Seçilen hizmet bilgisi */}
        <View style={styles.serviceBox}>
          <Text style={styles.businessName}>{business.name}</Text>
          <Text style={styles.serviceText}>
            {service.name} · {service.duration} dk · {service.price} ₺
          </Text>
        </View>

        {/* 1) Çalışan seçimi */}
        <Text style={styles.stepTitle}>1. Çalışan seçin</Text>
        <View style={styles.row}>
          {business.employees.map((employee) => (
            <Chip
              key={employee.id}
              label={employee.name}
              selected={employee.id === selectedEmployee.id}
              onPress={() => selectEmployee(employee)}
            />
          ))}
        </View>

        {/* 2) Tarih seçimi */}
        <Text style={styles.stepTitle}>2. Tarih seçin</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateList}>
          {getNextDays(DAYS_TO_SHOW).map((date) => {
            const open = isBusinessOpen(business.workingHours, date);
            const selected = date === selectedDate;
            return (
              <Pressable
                key={date}
                onPress={() => selectDate(date)}
                style={[styles.dateBox, !open && styles.dateBoxClosed, selected && styles.dateBoxSelected]}
              >
                <Text style={[styles.dateDay, selected && styles.textWhite]}>{getShortDayName(date)}</Text>
                <Text style={[styles.dateNumber, selected && styles.textWhite]}>{formatDateShort(date)}</Text>
                {!open && <Text style={[styles.closedText, selected && styles.textWhite]}>Kapalı</Text>}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 3) Saat seçimi */}
        <Text style={styles.stepTitle}>3. Saat seçin</Text>

        {/* Dolu saate dokunulduysa alternatif saat önerileri */}
        {suggestions.length > 0 && (
          <View style={styles.suggestionBox}>
            <Text style={styles.suggestionTitle}>Bu saat dolu. Size en yakın boş saatler:</Text>
            <View style={styles.row}>
              {suggestions.map((time) => (
                <Chip key={time} label={time} onPress={() => handleSlotPress({ time, available: true })} />
              ))}
            </View>
          </View>
        )}

        {/* Seçilen günde hiç boş saat kalmadıysa sonraki uygun günü öner */}
        {availableTimes.length === 0 && nextAvailable && (
          <View style={styles.suggestionBox}>
            <Text style={styles.suggestionTitle}>
              Bu gün için boş saat yok. İlk uygun zaman: {formatDateLong(nextAvailable.date)} {nextAvailable.firstTime}
            </Text>
            <AppButton
              title="Bu tarihe git"
              variant="outline"
              small
              onPress={() => {
                selectDate(nextAvailable.date);
                setSelectedTime(nextAvailable.firstTime);
              }}
            />
          </View>
        )}

        {isClosed ? (
          <Text style={styles.notice}>İşletme bu gün kapalıdır.</Text>
        ) : (
          <>
            <View style={styles.legend}>
              <LegendItem color={colors.white} border={colors.border} label="Boş" />
              <LegendItem color={colors.primary} label="Seçili" />
              <LegendItem color={colors.disabled} label="Dolu / Geçmiş" />
            </View>
            <View style={styles.slotGrid}>
              {slots.map((slot) => (
                <Pressable
                  key={slot.time}
                  onPress={() => handleSlotPress(slot)}
                  disabled={slot.reason === 'past'}
                  style={[
                    styles.slot,
                    !slot.available && styles.slotDisabled,
                    slot.time === selectedTime && styles.slotSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.slotText,
                      !slot.available && styles.slotTextDisabled,
                      slot.time === selectedTime && styles.textWhite,
                    ]}
                  >
                    {slot.time}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

      </ScrollView>

      {/* Alt kısımda özet ve onay butonu */}
      <View style={styles.footer}>
        {selectedTime ? (
          <Text style={styles.summary}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primary} /> {formatDateLong(selectedDate)},{' '}
            {selectedTime} - {calculateEndTime(selectedTime, service.duration)} · {selectedEmployee.name}
          </Text>
        ) : (
          <Text style={styles.summaryMuted}>Lütfen boş bir saat seçin.</Text>
        )}
        <AppButton title="Randevuyu Onayla" onPress={handleConfirm} disabled={!selectedTime} loading={isSaving} />
      </View>
    </View>
  );
}

function Chip({ label, selected, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipText, selected && styles.textWhite]}>{label}</Text>
    </Pressable>
  );
}

function LegendItem({ color, border, label }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color, borderColor: border || color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: 40 },
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 32 },
  serviceBox: {
    backgroundColor: colors.primaryBg,
    borderRadius: radius.normal,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  businessName: { fontSize: fontSizes.medium, fontWeight: '700', color: colors.text },
  serviceText: { fontSize: fontSizes.normal, color: colors.primary, fontWeight: '600', marginTop: 4 },
  stepTitle: { fontSize: fontSizes.medium, fontWeight: '700', color: colors.text, marginTop: 22, marginBottom: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: fontSizes.normal, color: colors.text, fontWeight: '600' },
  textWhite: { color: colors.white },
  dateList: { gap: 8, paddingRight: 8 },
  dateBox: {
    width: 64,
    paddingVertical: 10,
    borderRadius: radius.normal,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  dateBoxSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  dateBoxClosed: { backgroundColor: colors.background },
  dateDay: { fontSize: fontSizes.small, color: colors.textSecondary, fontWeight: '600' },
  dateNumber: { fontSize: fontSizes.normal, color: colors.text, fontWeight: '700', marginTop: 2 },
  closedText: { fontSize: 11, color: colors.danger, marginTop: 2 },
  notice: { fontSize: fontSizes.normal, color: colors.textSecondary },
  legend: { flexDirection: 'row', gap: 14, marginBottom: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 12, height: 12, borderRadius: 3, borderWidth: 1 },
  legendText: { fontSize: fontSizes.small, color: colors.textSecondary },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: {
    width: '22.5%',
    paddingVertical: 11,
    borderRadius: radius.small,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  slotSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  slotDisabled: { backgroundColor: colors.disabled, borderColor: colors.disabled },
  slotText: { fontSize: fontSizes.normal, fontWeight: '600', color: colors.text },
  slotTextDisabled: { color: colors.textMuted, textDecorationLine: 'line-through' },
  suggestionBox: {
    marginBottom: 14,
    padding: 14,
    borderRadius: radius.normal,
    backgroundColor: colors.warningSoft,
    gap: 10,
  },
  suggestionTitle: { fontSize: fontSizes.normal, color: colors.text, fontWeight: '600' },
  footer: {
    padding: 16,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 10,
  },
  summary: { fontSize: fontSizes.normal, color: colors.text, fontWeight: '600' },
  summaryMuted: { fontSize: fontSizes.normal, color: colors.textSecondary },
});
