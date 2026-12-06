// Uyarı ve onay pencereleri.
// Telefonda React Native'in Alert penceresini kullanır. Bilgisayarda (web önizleme)
// Alert butonları çalışmadığı için tarayıcının kendi pencereleri kullanılır.

import { Alert, Platform } from 'react-native';

export function showMessage(title, message) {
  if (Platform.OS === 'web') {
    window.alert(title + '\n\n' + message);
  } else {
    Alert.alert(title, message);
  }
}

// Kullanıcı "Evet" derse onConfirm fonksiyonu çalışır
export function confirmAction(title, message, onConfirm) {
  if (Platform.OS === 'web') {
    if (window.confirm(title + '\n\n' + message)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Evet', style: 'destructive', onPress: onConfirm },
  ]);
}
