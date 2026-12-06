// Randevu durumunu renkli küçük etiketle gösterir

import { Text, StyleSheet } from 'react-native';
import { colors, fontSizes } from '../theme/colors';
import { STATUS_LABELS } from '../services/appointmentService';

const BADGE_COLORS = {
  pending: { backgroundColor: colors.warningSoft, color: colors.warning },
  approved: { backgroundColor: colors.primarySoft, color: colors.primary },
  cancelled: { backgroundColor: colors.dangerSoft, color: colors.danger },
};

export default function StatusBadge({ status }) {
  const badgeColor = BADGE_COLORS[status];
  return (
    <Text style={[styles.badge, { backgroundColor: badgeColor.backgroundColor, color: badgeColor.color }]}>
      {STATUS_LABELS[status]}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    fontSize: fontSizes.small - 1,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
    alignSelf: 'flex-start',
  },
});
