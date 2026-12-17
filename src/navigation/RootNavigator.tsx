import React from 'react';
import { DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { useAuth } from '../features/auth/AuthContext';
import { LoadingView } from '../components/LoadingView';
import { AuthStack } from './AuthStack';
import { TripStack } from './TripStack';
import { colors } from '../theme';

const navTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.navy,
    text: colors.text,
    border: colors.border,
  },
};

/**
 * Chờ khôi phục phiên Auth rồi chọn AuthStack hoặc TripStack.
 * `key` theo UID: khi UID đổi (đăng xuất/đăng nhập tài khoản khác) toàn bộ
 * cây điều hướng bị dựng lại, mọi màn hình và listener cũ bị gỡ (T01, T11).
 */
export function RootNavigator() {
  const { user, initializing } = useAuth();
  if (initializing) {
    return <LoadingView message="Đang khôi phục phiên đăng nhập…" />;
  }
  return (
    <NavigationContainer key={user?.uid ?? 'guest'} theme={navTheme}>
      {user ? <TripStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
