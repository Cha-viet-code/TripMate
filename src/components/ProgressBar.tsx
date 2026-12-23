import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';

interface Props {
  /** 0–100, giá trị ngoài khoảng được cắt. */
  percent: number;
  color?: string;
  trackColor?: string;
}

/** Thanh tiến độ, chạy mượt tới giá trị mới. */
export function ProgressBar({ percent, color = colors.primary, trackColor = colors.primarySoft }: Props) {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  const [value] = useState(() => new Animated.Value(p));
  const shown = useRef(p);
  useEffect(() => {
    if (shown.current === p) {
      return;
    }
    shown.current = p;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => true)
      .then(reduced =>
        Animated.timing(value, {
          toValue: shown.current,
          duration: reduced ? 0 : 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false, // Bề rộng không chạy được trên native driver.
          isInteraction: false,
        }).start(),
      );
  }, [value, p]);
  return (
    <View
      style={[styles.track, { backgroundColor: trackColor }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: p }}>
      <Animated.View
        style={[
          styles.fill,
          { width: value.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }), backgroundColor: color },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 12, borderRadius: radius.full, overflow: 'hidden' },
  fill: { height: 12, borderRadius: radius.full },
});
