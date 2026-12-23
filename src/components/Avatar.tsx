import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { hueAt, radius } from '../theme';

/** Chữ cái đầu của thành viên trên nền màu riêng theo thứ tự trong nhóm. Tên luôn được in bên cạnh. */
export function Avatar({ name, index, size = 32 }: { name: string; index: number; size?: number }) {
  const hue = hueAt(index);
  return (
    <View
      style={[styles.circle, { width: size, height: size, backgroundColor: hue.solid }]}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden>
      <Text style={[styles.text, { color: hue.onSolid, fontSize: size * 0.45 }]}>{name.trim().charAt(0).toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  text: { fontWeight: '800' },
});
