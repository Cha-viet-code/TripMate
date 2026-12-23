import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { useBottomInset } from './useBottomInset';
import { colors, fontSize, gradient, shadow, size, spacing } from '../theme';

/** Nút nổi có nhãn ở góc dưới phải. Đặt trong View có flex: 1. */
export function Fab({ label, onPress }: { label: string; onPress: () => void }) {
  const bottom = useBottomInset();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.fab, { bottom: spacing.md + bottom }]}>
      <Icon name="plus" color={colors.onPrimary} size={22} />
      <Text style={styles.label}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: spacing.md,
    height: size.fab,
    paddingHorizontal: spacing.lg - 4,
    borderRadius: size.fab / 2,
    ...gradient('sunset'),
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...shadow.raised,
  },
  label: { color: colors.onPrimary, fontSize: fontSize.body, fontWeight: '700' },
});
