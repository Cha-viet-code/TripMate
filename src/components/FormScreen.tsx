import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useBottomInset } from './useBottomInset';
import { colors, radius, shadow, spacing } from '../theme';

interface Props {
  children: React.ReactNode;
  /** false: không bọc nội dung trong thẻ trắng (màn đăng nhập tự dựng khung). */
  card?: boolean;
}

/** Khung biểu mẫu: bàn phím không che nút Lưu (KeyboardAvoidingView). */
export function FormScreen({ children, card = true }: Props) {
  const bottom = useBottomInset();
  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xl + bottom }]} keyboardShouldPersistTaps="handled">
        {card ? <View style={styles.card}>{children}</View> : children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, flexGrow: 1 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg - 4, ...shadow.card },
});
