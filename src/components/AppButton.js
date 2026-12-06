// Uygulamanın her yerinde aynı görünen buton.
// variant: "primary" (yeşil), "outline" (çerçeveli), "danger" (kırmızı)

import { Pressable, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, fontSizes, radius } from '../theme/colors';

export default function AppButton({ title, onPress, variant = 'primary', disabled = false, loading = false, style, small = false }) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        small && styles.small,
        styles[variant],
        isDisabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? colors.primary : colors.white} />
      ) : (
        <Text style={[styles.text, small && styles.smallText, variant === 'outline' && styles.outlineText]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: radius.normal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.small,
  },
  primary: { backgroundColor: colors.primary },
  danger: { backgroundColor: colors.danger },
  outline: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.8 },
  text: {
    color: colors.white,
    fontSize: fontSizes.normal,
    fontWeight: '600',
  },
  smallText: { fontSize: fontSizes.small },
  outlineText: { color: colors.primary },
});
