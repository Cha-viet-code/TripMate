import { getApp } from '@react-native-firebase/app';
import {
  initializeAppCheck,
  ReactNativeFirebaseAppCheckProvider,
} from '@react-native-firebase/app-check';

/**
 * App Check chứng minh với Firebase rằng yêu cầu đến từ đúng app này.
 * - Bản debug: SDK tự sinh debug token và in ra logcat; phải khai báo token đó trong
 *   Firebase Console (App Check → Apps → Manage debug tokens). KHÔNG đưa token lên Git.
 * - Bản release: dùng Play Integrity, cần đăng ký SHA-256 của khóa ký trong Console.
 */
export const appCheck = initializeAppCheck(getApp(), {
  provider: new ReactNativeFirebaseAppCheckProvider({
    android: { provider: __DEV__ ? 'debug' : 'playIntegrity' },
    apple: { provider: __DEV__ ? 'debug' : 'appAttestWithDeviceCheckFallback' },
  }),
  isTokenAutoRefreshEnabled: true,
});
