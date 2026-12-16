import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../features/auth/AuthContext';
import { LoadingView } from '../components/LoadingView';
import { AuthStack } from './AuthStack';
import { TripStack } from './TripStack';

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
    <NavigationContainer key={user?.uid ?? 'guest'}>
      {user ? <TripStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
