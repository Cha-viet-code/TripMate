import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { colors, fontSize } from '../theme';

export const stackScreenOptions: NativeStackNavigationOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.ink,
  headerTitleStyle: { fontWeight: '700', fontSize: fontSize.subtitle, color: colors.ink },
  headerShadowVisible: false,
  statusBarStyle: 'dark',
  contentStyle: { backgroundColor: colors.background },
};
