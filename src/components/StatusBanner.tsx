import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, spacing, touchTarget } from '../theme';

type Kind = 'info' | 'error' | 'warning';

interface Props {
  kind?: Kind;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Khung trạng thái chung: lỗi chung phía trên nút, đang xem bản cục bộ, ... */
export function StatusBanner({ kind = 'info', message, actionLabel, onAction }: Props) {
  return (
    <View style={[styles.box, styles[kind]]} accessibilityRole="alert">
      <Text style={[styles.text, kind === 'error' && styles.errorText]}>{message}</Text>
      {actionLabel && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} style={styles.action}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: spacing.sm, padding: spacing.md, marginBottom: spacing.md },
  info: { backgroundColor: colors.surface },
  warning: { backgroundColor: colors.warningSurface },
  error: { backgroundColor: colors.dangerSurface },
  text: { fontSize: fontSize.body, color: colors.text },
  errorText: { color: colors.danger },
  action: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  actionText: { color: colors.primary, fontWeight: '600', fontSize: fontSize.body },
});
