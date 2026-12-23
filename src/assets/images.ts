import type { ImageSourcePropType } from 'react-native';
import { coverKey, type CoverKey } from '../lib/coverKey';

/** Ảnh tĩnh của app, xuất từ design/art.mjs bằng `npm run assets`. */
export const images = {
  logo: require('./images/logo.png') as ImageSourcePropType,
  authHero: require('./images/auth-hero.png') as ImageSourcePropType,
  emptyTrips: require('./images/empty-trips.png') as ImageSourcePropType,
  emptySchedule: require('./images/empty-schedule.png') as ImageSourcePropType,
  emptyExpenses: require('./images/empty-expenses.png') as ImageSourcePropType,
  coverHero: require('./images/cover-hero.png') as ImageSourcePropType,
};

/** Ảnh rời chuyển động trên đầu trang. */
export const sprites = {
  cloud: require('./images/sprite-cloud.png') as ImageSourcePropType,
  balloon: require('./images/sprite-balloon.png') as ImageSourcePropType,
  plane: require('./images/sprite-plane.png') as ImageSourcePropType,
};

const covers: Record<CoverKey, ImageSourcePropType> = {
  bien: require('./images/cover-sea.png') as ImageSourcePropType,
  nui: require('./images/cover-mountain.png') as ImageSourcePropType,
  thanh_pho: require('./images/cover-city.png') as ImageSourcePropType,
  da_nang: require('./images/cover-danang.png') as ImageSourcePropType,
  da_lat: require('./images/cover-dalat.png') as ImageSourcePropType,
  hue: require('./images/cover-hue.png') as ImageSourcePropType,
};

/** Ảnh bìa của điểm đến: tranh riêng nếu có, không thì theo kiểu biển, núi, thành phố. */
export const coverFor = (destination: string): ImageSourcePropType => covers[coverKey(destination)];

/** Icon nét trắng 24×24, đổi màu bằng tintColor (xem components/Icon). */
export const icons = {
  pin: require('./images/icon-pin.png') as ImageSourcePropType,
  calendar: require('./images/icon-calendar.png') as ImageSourcePropType,
  clock: require('./images/icon-clock.png') as ImageSourcePropType,
  users: require('./images/icon-users.png') as ImageSourcePropType,
  wallet: require('./images/icon-wallet.png') as ImageSourcePropType,
  sparkle: require('./images/icon-sparkle.png') as ImageSourcePropType,
  plus: require('./images/icon-plus.png') as ImageSourcePropType,
  minus: require('./images/icon-minus.png') as ImageSourcePropType,
  close: require('./images/icon-close.png') as ImageSourcePropType,
  check: require('./images/icon-check.png') as ImageSourcePropType,
  back: require('./images/icon-back.png') as ImageSourcePropType,
  forward: require('./images/icon-forward.png') as ImageSourcePropType,
  logout: require('./images/icon-logout.png') as ImageSourcePropType,
  bell: require('./images/icon-bell.png') as ImageSourcePropType,
  food: require('./images/icon-food.png') as ImageSourcePropType,
  car: require('./images/icon-car.png') as ImageSourcePropType,
  bed: require('./images/icon-bed.png') as ImageSourcePropType,
  camera: require('./images/icon-camera.png') as ImageSourcePropType,
  tag: require('./images/icon-tag.png') as ImageSourcePropType,
  suitcase: require('./images/icon-suitcase.png') as ImageSourcePropType,
};

export type IconName = keyof typeof icons;
