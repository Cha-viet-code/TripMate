import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import type { IconName } from '../assets/images';
import { colors, fontSize, radius, size, spacing } from '../theme';
import { Icon } from './Icon';

type Variant = 'primary' | 'secondary' | 'danger' | 'text';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  /** Chia đều bề ngang khi đặt nhiều nút trên một hàng. */
  flex?: boolean;
  testID?: string;
}

const LABEL_COLOR: Record<Variant, string> = {
  primary: colors.onPrimary,
  secondary: colors.primary,
  danger: colors.danger,
  text: colors.primary,
};

export function Button({ label, onPress, variant = 'primary', icon, disabled, loading, flex, testID }: Props) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        flex && styles.flex,
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}>
      {loading ? (
        <ActivityIndicator color={LABEL_COLOR[variant]} />
      ) : (
        <>
          {icon ? <Icon name={icon} color={LABEL_COLOR[variant]} /> : null}
          <Text style={[styles.label, { color: LABEL_COLOR[variant] }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: size.input,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.primaryTint },
  danger: { backgroundColor: colors.dangerSurface },
  text: { backgroundColor: 'transparent', minHeight: 48 },
  flex: { flex: 1 },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
  label: { fontSize: fontSize.body, fontWeight: '700', flexShrink: 1, textAlign: 'center' },
});
