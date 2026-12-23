import React from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../theme';

interface Props {
  source: ImageSourcePropType;
  style?: StyleProp<ViewStyle>;
  /** Lớp trang trí nằm giữa ảnh và nội dung, không nhận chạm. */
  decor?: React.ReactNode;
  children: React.ReactNode;
}

/** Khối có ảnh bìa phủ kín phía sau nội dung; ảnh được cắt theo góc bo của khối. */
export function Cover({ source, style, decor, children }: Props) {
  return (
    <View style={[styles.box, style]}>
      {/* Khung riêng cho ảnh: khối cha chỉ có minHeight nên ảnh cần một khung đã có kích thước. */}
      <View
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        <Image source={source} style={styles.image} resizeMode="cover" accessibilityIgnoresInvertColors />
        {decor}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', backgroundColor: colors.ink },
  image: { width: '100%', height: '100%' },
});
