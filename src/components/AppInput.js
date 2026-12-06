// Başlığı ve hata mesajı olan metin kutusu

import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors, fontSizes, radius } from '../theme/colors';

export default function AppInput({ label, error, style, ...inputProps }) {
  return (
    <View style={[styles.container, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholderTextColor={colors.textMuted}
        {...inputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  label: {
    fontSize: fontSizes.small,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.normal,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: fontSizes.normal,
    color: colors.text,
  },
  inputError: { borderColor: colors.danger },
  error: {
    color: colors.danger,
    fontSize: fontSizes.small,
    marginTop: 4,
  },
});
