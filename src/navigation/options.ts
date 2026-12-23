import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { colors, fontSize } from '../theme';

export const stackScreenOptions: NativeStackNavigationOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.navy,
  headerTitleStyle: { fontWeight: '700', fontSize: fontSize.subtitle, color: colors.navy },
  headerShadowVisible: false,
  statusBarStyle: 'dark',
  contentStyle: { backgroundColor: colors.background },
};
