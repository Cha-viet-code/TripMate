import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, fontSize, spacing, touchTarget } from '../theme';

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  options: ReadonlyArray<Option<T>>;
  selected: T | '';
  onSelect: (value: T) => void;
  accessibilityLabel: string;
}

/** Dãy lựa chọn cuộn ngang (chọn ngày trong lịch, danh mục chi phí). */
export function ChipGroup<T extends string>({ options, selected, onSelect, accessibilityLabel }: Props<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel={accessibilityLabel}
      contentContainerStyle={styles.row}>
      {options.map(o => {
        const active = o.value === selected;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(o.value)}
            style={[styles.chip, active && styles.active]}>
            <Text style={[styles.text, active && styles.activeText]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingVertical: spacing.xs },
  chip: {
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: touchTarget / 2,
    borderWidth: 1,
    borderColor: colors.primary,
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  active: { backgroundColor: colors.primary },
  text: { fontSize: fontSize.body, color: colors.primary },
  activeText: { color: colors.onPrimary, fontWeight: '600' },
});
