import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';

/** Dải màu sau thanh trạng thái cho màn không có thanh đầu trang, để giờ và pin màu trắng luôn đọc được. */
export function StatusBarStrip() {
  const { top } = useSafeAreaInsets();
  return <View style={[styles.strip, { height: top }]} />;
}

const styles = StyleSheet.create({
  strip: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.primary },
});
