import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { StatusBanner } from '../../components/StatusBanner';
import { validateRegister } from '../../lib/validation';
import type { AuthScreenProps } from '../../navigation/types';
import { colors, fontSize, spacing, touchTarget } from '../../theme';
import { AuthScreenLayout } from './AuthScreenLayout';
import { register } from './authRepository';

/** M02 · Đăng ký. Thành công thì Firebase tự đăng nhập và app mở M03. */
export function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<ReturnType<typeof validateRegister>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    const e = validateRegister(email, password, confirm);
    setErrors(e);
    setFormError(null);
    if (Object.keys(e).length > 0) {
      return;
    }
    setSubmitting(true);
    const result = await register(email, password);
    if (!result.ok) {
      setFormError(result.message);
      setSubmitting(false);
    }
  };

  return (
    <AuthScreenLayout heading="Tạo tài khoản" subheading="Lưu lịch trình và chi phí, đồng bộ trên mọi thiết bị.">
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="ban@vidu.com"
        error={errors.email}
      />
      <TextField
        label="Mật khẩu"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        hint="Ít nhất 6 ký tự"
        error={errors.password}
      />
      <TextField
        label="Nhập lại mật khẩu"
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        error={errors.confirm}
      />
      {formError ? <StatusBanner kind="error" message={formError} /> : null}
      <Button label="Đăng ký" onPress={onSubmit} loading={submitting} />
      <View style={styles.footer}>
        <Text style={styles.footerText}>Đã có tài khoản?</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đăng nhập"
          onPress={() => navigation.goBack()}
          style={styles.link}>
          <Text style={styles.linkText}>Đăng nhập</Text>
        </Pressable>
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm },
  footerText: { fontSize: fontSize.small, color: colors.textMuted },
  link: { minHeight: touchTarget, justifyContent: 'center' },
  linkText: { fontSize: fontSize.small, color: colors.primary, fontWeight: '700' },
});
