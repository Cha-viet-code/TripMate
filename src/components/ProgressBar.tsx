import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';

interface Props {
  /** 0–100, giá trị ngoài khoảng được cắt. */
  percent: number;
  color?: string;
  trackColor?: string;
}

export function ProgressBar({ percent, color = colors.accent, trackColor = colors.primarySoft }: Props) {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <View
      style={[styles.track, { backgroundColor: trackColor }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: p }}>
      <View style={[styles.fill, { width: `${p}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 10, borderRadius: radius.full, overflow: 'hidden' },
  fill: { height: 10, borderRadius: radius.full },
});
