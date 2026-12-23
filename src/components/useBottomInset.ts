import { useContext } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

/** Khoảng trống cho thanh điều hướng hệ thống (app vẽ tràn cạnh). Bằng 0 khi không có provider. */
export const useBottomInset = () => useContext(SafeAreaInsetsContext)?.bottom ?? 0;
