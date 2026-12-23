import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { colors } from '../theme';
import { Icon } from './Icon';

interface Props {
  checked: boolean;
  color: string;
  onColor?: string;
  radius: number;
}

/** Ô đánh dấu, nảy lên khi vừa được tích. */
export function CheckMark({ checked, color, onColor = colors.onPrimary, radius }: Props) {
  const [scale] = useState(() => new Animated.Value(1));
  const before = useRef(checked);
  useEffect(() => {
    if (checked && !before.current) {
      scale.setValue(0.6);
      Animated.spring(scale, { toValue: 1, speed: 16, bounciness: 18, useNativeDriver: true, isInteraction: false }).start();
    }
    before.current = checked;
  }, [checked, scale]);
  return (
    <Animated.View
      style={[
        styles.box,
        { borderRadius: radius, borderColor: color, transform: [{ scale }] },
        checked && { backgroundColor: color },
      ]}>
      {checked ? <Icon name="check" size={18} color={onColor} /> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { width: 28, height: 28, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
