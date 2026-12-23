import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Icon } from './Icon';
import { useBottomInset } from './useBottomInset';
import { colors, fontSize, shadow, size, spacing } from '../theme';

/** Nút nổi có nhãn ở góc dưới phải. Đặt trong View có flex: 1. */
export function Fab({ label, onPress }: { label: string; onPress: () => void }) {
  const bottom = useBottomInset();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.fab, { bottom: spacing.md + bottom }, pressed && styles.pressed]}>
      <Icon name="plus" color={colors.onPrimary} size={22} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: spacing.md,
    height: size.fab,
    paddingHorizontal: spacing.lg - 4,
    borderRadius: size.fab / 2,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...shadow.raised,
  },
  pressed: { opacity: 0.88 },
  label: { color: colors.onPrimary, fontSize: fontSize.body, fontWeight: '700' },
});
