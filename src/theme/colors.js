// AKRAN web sitesindeki renk paleti (tailwind.config.ts -> akran renkleri)
export const colors = {
  primary: '#16a34a', // akran-600: ana butonlar
  primaryLight: '#22c55e', // akran-500
  primarySoft: '#dcfce7', // akran-100: seçili kutular, rozetler
  primaryBg: '#f0fdf4', // akran-50: açık arka planlar
  accent: '#a3e635', // web sitesindeki lime vurgu rengi

  text: '#111827', // gray-900
  textSecondary: '#4b5563', // gray-600
  textMuted: '#9ca3af', // gray-400

  background: '#f9fafb', // gray-50
  white: '#ffffff',
  border: '#e5e7eb', // gray-200
  disabled: '#e5e7eb',

  danger: '#dc2626',
  dangerSoft: '#fee2e2',
  warning: '#d97706',
  warningSoft: '#fef3c7',
};

// Tüm ekranlarda aynı yazı boyutlarını kullanmak için
export const fontSizes = {
  small: 13,
  normal: 15,
  medium: 17,
  large: 20,
  title: 26,
};

export const radius = {
  small: 8,
  normal: 12,
  large: 16,
};
