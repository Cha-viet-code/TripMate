import React, { useState } from 'react';
import { Animated, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
}

/** Vùng bấm lún nhẹ khi chạm và nảy lại khi thả. */
export function PressableScale({ style, ...props }: Props) {
  const [scale] = useState(() => new Animated.Value(1));
  const to = (toValue: number) =>
    Animated.spring(scale, { toValue, speed: 40, bounciness: 10, useNativeDriver: true, isInteraction: false }).start();
  return (
    <AnimatedPressable
      {...props}
      onPressIn={() => to(0.96)}
      onPressOut={() => to(1)}
      style={[style, { transform: [{ scale }] }]}
    />
  );
}
