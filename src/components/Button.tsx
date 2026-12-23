import React from 'react';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import type { IconName } from '../assets/images';
import { colors, fontSize, gradient, radius, size, spacing } from '../theme';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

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
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={[
        styles.base,
        styles[variant],
        flex && styles.flex,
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
    </PressableScale>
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
  primary: gradient('sunset'),
  secondary: { backgroundColor: colors.primaryTint },
  danger: { backgroundColor: colors.dangerSurface },
  text: { backgroundColor: 'transparent', minHeight: 48 },
  flex: { flex: 1 },
  disabled: { opacity: 0.5 },
  label: { fontSize: fontSize.body, fontWeight: '700', flexShrink: 1, textAlign: 'center' },
});
