import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { IconName } from '../assets/images';
import { colors, radius, touchTarget } from '../theme';
import { Icon } from './Icon';

interface Props {
  icon: IconName;
  label: string;
  onPress: () => void;
}

/** Nút tròn đặt trên ảnh bìa (quay lại, đăng xuất). */
export function RoundButton({ icon, label, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Icon name={icon} color={colors.onPrimary} size={22} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: radius.full,
    backgroundColor: colors.scrim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
});
