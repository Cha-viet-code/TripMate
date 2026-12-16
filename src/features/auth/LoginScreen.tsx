import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FormScreen } from '../../components/FormScreen';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { StatusBanner } from '../../components/StatusBanner';
import { validateLogin } from '../../lib/validation';
import type { AuthScreenProps } from '../../navigation/types';
import { colors, fontSize, spacing } from '../../theme';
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
    <FormScreen>
      <View style={styles.hero}>
        <Text style={styles.brand}>TripMate</Text>
        <Text style={styles.tagline}>Lịch theo ngày và chi phí cho chuyến đi tự túc</Text>
      </View>
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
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
      <View style={styles.actions}>
        <Button label="Đăng nhập" onPress={onSubmit} loading={submitting} testID="login-submit" />
        <Button label="Tạo tài khoản" variant="text" onPress={() => navigation.navigate('Register')} />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  hero: { marginVertical: spacing.lg, gap: spacing.sm },
  brand: { fontSize: fontSize.title, fontWeight: '700', color: colors.primary },
  tagline: { fontSize: fontSize.body, color: colors.text },
  actions: { gap: spacing.sm },
});
