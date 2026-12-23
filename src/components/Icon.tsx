import React from 'react';
import { Image } from 'react-native';
import { icons, type IconName } from '../assets/images';
import { colors } from '../theme';

interface Props {
  name: IconName;
  size?: number;
  color?: string;
}

/** Icon trang trí; nhãn cho trình đọc màn hình đặt ở nút hoặc chữ bên cạnh. */
export function Icon({ name, size = 20, color = colors.primary }: Props) {
  return (
    <Image
      source={icons[name]}
      style={{ width: size, height: size, tintColor: color }}
      accessible={false}
      accessibilityIgnoresInvertColors
    />
  );
}
