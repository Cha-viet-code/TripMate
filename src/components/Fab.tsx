import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fontSize, shadow, size, spacing } from '../theme';

/** Nút nổi có nhãn ở góc dưới phải. Đặt trong View có flex: 1. */
export function Fab({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.fab, pressed && styles.pressed]}>
      <Text style={styles.plus}>+</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.lg,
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
  plus: { color: colors.onPrimary, fontSize: 26, lineHeight: 28, fontWeight: '400' },
  label: { color: colors.onPrimary, fontSize: fontSize.body, fontWeight: '700' },
});
