import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { StatusBanner } from '../../components/StatusBanner';
import { validateLogin } from '../../lib/validation';
import type { AuthScreenProps } from '../../navigation/types';
import { colors, fontSize, spacing, touchTarget } from '../../theme';
import { AuthScreenLayout } from './AuthScreenLayout';
import { signIn } from './authRepository';

/** M01 · Đăng nhập. Thành công thì RootNavigator tự chuyển sang M03. */
export function LoginScreen({ navigation }: AuthScreenProps<'Login'>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<ReturnType<typeof validateLogin>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    const e = validateLogin(email, password);
    setErrors(e);
    setFormError(null);
    if (Object.keys(e).length > 0) {
      return;
    }
    setSubmitting(true);
    const result = await signIn(email, password);
    if (!result.ok) {
      setFormError(result.message);
      setSubmitting(false);
    }
    // Khi thành công màn hình này bị gỡ, không cần setState.
  };

  return (
    <AuthScreenLayout heading="Chào mừng trở lại!" subheading="Đăng nhập để xem các chuyến đi của bạn.">
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="ban@vidu.com"
        error={errors.email}
        testID="login-email"
      />
      <TextField
        label="Mật khẩu"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
        error={errors.password}
        testID="login-password"
      />
      {formError ? <StatusBanner kind="error" message={formError} /> : null}
      <Button label="Đăng nhập" onPress={onSubmit} loading={submitting} testID="login-submit" />
      <View style={styles.footer}>
        <Text style={styles.footerText}>Chưa có tài khoản?</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tạo tài khoản"
          onPress={() => navigation.navigate('Register')}
          style={styles.link}>
          <Text style={styles.linkText}>Tạo tài khoản</Text>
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
