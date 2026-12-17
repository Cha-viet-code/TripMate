import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing, touchTarget } from '../theme';

interface Props {
  options: ReadonlyArray<string>;
  selected: ReadonlyArray<string>;
  onChange: (selected: string[]) => void;
  accessibilityLabel: string;
}

/** Chọn nhiều giá trị (xuống dòng khi hết chỗ). Giữ thứ tự theo `options`. */
export function MultiChipGroup({ options, selected, onChange, accessibilityLabel }: Props) {
  const toggle = (o: string) => {
    const next = selected.includes(o) ? selected.filter(s => s !== o) : [...selected, o];
    onChange(options.filter(x => next.includes(x)));
  };
  return (
    <View style={styles.wrap} accessibilityLabel={accessibilityLabel}>
      {options.map(o => {
        const active = selected.includes(o);
        return (
          <Pressable
            key={o}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: active }}
            onPress={() => toggle(o)}
            style={[styles.chip, active && styles.active]}>
            <Text style={[styles.text, active && styles.activeText]}>
              {active ? '✓ ' : ''}
              {o}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingVertical: spacing.xs },
  chip: {
    minHeight: touchTarget - 8,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  active: { backgroundColor: colors.primaryContainer, borderColor: colors.primary },
  text: { fontSize: fontSize.small, color: colors.text, fontWeight: '500' },
  activeText: { color: colors.navy, fontWeight: '700' },
});
