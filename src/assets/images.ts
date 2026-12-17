import type { ImageSourcePropType } from 'react-native';

/** Ảnh tĩnh của app, xuất từ design/art.mjs bằng `npm run assets`. */
export const images = {
  logo: require('./images/logo.png') as ImageSourcePropType,
  authHero: require('./images/auth-hero.png') as ImageSourcePropType,
  emptyTrips: require('./images/empty-trips.png') as ImageSourcePropType,
  emptySchedule: require('./images/empty-schedule.png') as ImageSourcePropType,
  emptyExpenses: require('./images/empty-expenses.png') as ImageSourcePropType,
};
