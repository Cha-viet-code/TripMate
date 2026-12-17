import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, size, spacing, touchTarget } from '../theme';

interface Props {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Đơn vị in sau số, ví dụ "người". */
  unit?: string;
  error?: string;
}

/** Bấm − / + để đổi số nhỏ (số người) thay vì gõ bàn phím. */
export function Stepper({ label, value, onChange, min = 1, max = 99, unit, error }: Props) {
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[styles.box, error ? styles.boxError : null]}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min, max, now: value, text: unit ? `${value} ${unit}` : String(value) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={e => (e.nativeEvent.actionName === 'increment' ? inc() : dec())}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Giảm ${label.toLowerCase()}`}
          disabled={value <= min}
          onPress={dec}
          style={({ pressed }) => [styles.btn, pressed && styles.pressed, value <= min && styles.disabled]}>
          <Text style={styles.btnText}>−</Text>
        </Pressable>
        <Text style={styles.value}>
          {value}
          {unit ? <Text style={styles.unit}> {unit}</Text> : null}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Tăng ${label.toLowerCase()}`}
          disabled={value >= max}
          onPress={inc}
          style={({ pressed }) => [styles.btn, pressed && styles.pressed, value >= max && styles.disabled]}>
          <Text style={styles.btnText}>+</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  label: { fontSize: fontSize.small, color: colors.text, marginBottom: spacing.xs + 2, fontWeight: '600' },
  box: {
    minHeight: size.input,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xs,
  },
  boxError: { borderColor: colors.danger, borderWidth: 2 },
  btn: {
    width: touchTarget - 4,
    height: touchTarget - 4,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.primaryContainer },
  disabled: { opacity: 0.4 },
  btnText: { fontSize: fontSize.title, color: colors.primary, fontWeight: '700' },
  value: { flex: 1, textAlign: 'center', fontSize: fontSize.subtitle, fontWeight: '700', color: colors.text },
  unit: { fontSize: fontSize.small, fontWeight: '400', color: colors.textMuted },
  error: { color: colors.danger, fontSize: fontSize.caption, marginTop: spacing.xs },
});
