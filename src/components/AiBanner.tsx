import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, gradient, hues, radius, shadow, spacing } from '../theme';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

/** Lối vào màn AI gợi ý địa điểm, dùng ở Tổng quan và Lịch trình. */
export function AiBanner({ destination, onPress }: { destination: string; onPress: () => void }) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`AI gợi ý địa điểm ở ${destination}`}
      onPress={onPress}
      style={styles.box}>
      <View style={styles.icon}>
        <Icon name="sparkle" color={hues.mango.onSolid} size={22} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>AI gợi ý địa điểm</Text>
        <Text style={styles.text} numberOfLines={2}>
          Tìm nơi nên đến ở {destination} rồi thêm thẳng vào lịch
        </Text>
      </View>
      <Icon name="forward" color={colors.onPrimary} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    ...gradient('orchid'),
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow.card,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: hues.mango.solid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
  title: { fontSize: fontSize.body, fontWeight: '700', color: colors.onPrimary },
  text: { fontSize: fontSize.caption, color: colors.onDarkMuted, lineHeight: 18 },
});
