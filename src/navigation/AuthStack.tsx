import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../features/auth/LoginScreen';
import { RegisterScreen } from '../features/auth/RegisterScreen';
import type { AuthStackParamList } from './types';
import { stackScreenOptions } from './options';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ ...stackScreenOptions, statusBarStyle: 'light' }}>
      <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Đăng nhập', headerShown: false }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Tạo tài khoản', headerShown: false }} />
    </Stack.Navigator>
  );
}
