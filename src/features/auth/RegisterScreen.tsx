import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FormScreen } from '../../components/FormScreen';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { StatusBanner } from '../../components/StatusBanner';
import { validateRegister } from '../../lib/validation';
import type { AuthScreenProps } from '../../navigation/types';
import { spacing } from '../../theme';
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
    <FormScreen>
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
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
      <View style={styles.actions}>
        <Button label="Đăng ký" onPress={onSubmit} loading={submitting} />
        <Button label="Đã có tài khoản? Đăng nhập" variant="text" onPress={() => navigation.goBack()} />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({ actions: { gap: spacing.sm } });
