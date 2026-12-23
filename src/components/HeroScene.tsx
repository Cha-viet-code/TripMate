import React, { useEffect, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { images, sprites } from '../assets/images';
import { Cover } from './Cover';
import { useReducedMotion } from './useReducedMotion';

interface Props {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

/** Ảnh đầu trang có mây trôi, khinh khí cầu và máy bay. Đứng yên khi màn bị che hoặc máy tắt chuyển động. */
export function HeroScene({ style, children }: Props) {
  const reduced = useReducedMotion();
  const moving = useIsFocused() && !reduced;
  return (
    <Cover
      source={images.coverHero}
      style={style}
      decor={
        <>
          <Floating source={sprites.cloud} size={[110, 40]} style={styles.cloudLeft} dx={36} duration={14000} moving={moving} />
          <Floating source={sprites.cloud} size={[76, 28]} style={styles.cloudRight} dx={-28} duration={11000} moving={moving} />
          <Floating source={sprites.plane} size={[92, 46]} style={styles.plane} dx={26} dy={-12} duration={5200} moving={moving} />
          <Floating source={sprites.balloon} size={[62, 85]} style={styles.balloon} dy={-14} duration={3600} moving={moving} />
        </>
      }>
      {children}
    </Cover>
  );
}

interface FloatingProps {
  source: ImageSourcePropType;
  size: readonly [number, number];
  style: ViewStyle;
  dx?: number;
  dy?: number;
  duration: number;
  moving: boolean;
}

/** Trôi qua lại giữa vị trí gốc và vị trí lệch (dx, dy). */
function Floating({ source, size, style, dx = 0, dy = 0, duration, moving }: FloatingProps) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!moving) {
      return;
    }
    const leg = (toValue: number) =>
      Animated.timing(t, { toValue, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true, isInteraction: false });
    const loop = Animated.loop(Animated.sequence([leg(1), leg(0)]));
    loop.start();
    return () => loop.stop();
  }, [t, duration, moving]);
  const shift = (distance: number) => t.interpolate({ inputRange: [0, 1], outputRange: [0, distance] });
  return (
    <Animated.View style={[styles.sprite, style, { transform: [{ translateX: shift(dx) }, { translateY: shift(dy) }] }]}>
      <Image source={source} style={{ width: size[0], height: size[1] }} accessibilityIgnoresInvertColors />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sprite: { position: 'absolute' },
  cloudLeft: { top: '19%', left: '4%', opacity: 0.75 },
  cloudRight: { top: '13%', right: '30%', opacity: 0.5 },
  plane: { top: '27%', left: '34%' },
  balloon: { top: '25%', right: '7%' },
});
