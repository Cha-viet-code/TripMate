import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing, touchTarget } from '../theme';

type Kind = 'info' | 'error' | 'warning';

interface Props {
  kind?: Kind;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const STYLE: Record<Kind, { bg: string; fg: string; bar: string; glyph: string }> = {
  info: { bg: colors.primarySoft, fg: colors.primary, bar: colors.accent, glyph: 'i' },
  warning: { bg: colors.warningSurface, fg: colors.warning, bar: colors.warning, glyph: '!' },
  error: { bg: colors.dangerSurface, fg: colors.danger, bar: colors.danger, glyph: '!' },
};

/** Khung trạng thái chung: lỗi phía trên nút, đang xem bản cục bộ, ... */
export function StatusBanner({ kind = 'info', message, actionLabel, onAction }: Props) {
  const s = STYLE[kind];
  return (
    <View style={[styles.box, { backgroundColor: s.bg, borderLeftColor: s.bar }]} accessibilityRole="alert">
      <View style={[styles.dot, { backgroundColor: s.fg }]}>
        <Text style={styles.dotText}>{s.glyph}</Text>
      </View>
      <View style={styles.body}>
        <Text style={[styles.text, kind === 'error' && styles.errorText]}>{message}</Text>
        {actionLabel && onAction ? (
          <Pressable accessibilityRole="button" onPress={onAction} style={styles.action}>
            <Text style={[styles.actionText, { color: s.fg }]}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  dot: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  dotText: { color: colors.onPrimary, fontSize: 12, fontWeight: '800' },
  body: { flex: 1 },
  text: { fontSize: fontSize.small, color: colors.text, lineHeight: 20 },
  errorText: { color: colors.danger },
  action: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  actionText: { fontWeight: '700', fontSize: fontSize.small },
});
