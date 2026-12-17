import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, fontSize, radius, size, spacing, touchTarget } from '../theme';

interface Props extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
}

/**
 * Ô nhập có nhãn phía trên, viền đổi màu khi đang nhập hoặc có lỗi.
 * Với secureTextEntry, có nút Hiện/Ẩn mật khẩu.
 */
export function TextField({ label, error, hint, style, secureTextEntry, onFocus, onBlur, ...input }: Props) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, focused && styles.boxFocus, error ? styles.boxError : null]}>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, style]}
          secureTextEntry={secureTextEntry && hidden}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...input}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Hiện mật khẩu' : 'Ẩn mật khẩu'}
            onPress={() => setHidden(h => !h)}
            style={styles.toggle}>
            <Text style={styles.toggleText}>{hidden ? 'Hiện' : 'Ẩn'}</Text>
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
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
  },
  boxFocus: { borderColor: colors.primary, borderWidth: 2, backgroundColor: colors.surface },
  boxError: { borderColor: colors.danger, borderWidth: 2 },
  input: {
    flex: 1,
    minHeight: size.input - 4,
    paddingHorizontal: spacing.md,
    fontSize: fontSize.body,
    color: colors.text,
  },
  toggle: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.md },
  toggleText: { color: colors.primary, fontSize: fontSize.small, fontWeight: '700' },
  error: { color: colors.danger, fontSize: fontSize.caption, marginTop: spacing.xs },
  hint: { color: colors.textMuted, fontSize: fontSize.caption, marginTop: spacing.xs },
});
