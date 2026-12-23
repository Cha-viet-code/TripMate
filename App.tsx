import React, { useEffect } from 'react';
import { Alert, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/features/auth/AuthContext';
import { MESSAGES } from './src/lib/errors';
import { onLateWriteFailure } from './src/lib/firebase/write';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  useEffect(() => onLateWriteFailure(() => Alert.alert('Thay đổi chưa được lưu', MESSAGES.lateWrite)), []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
