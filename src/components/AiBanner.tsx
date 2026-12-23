import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, shadow, spacing } from '../theme';
import { Icon } from './Icon';

/** Lối vào màn AI gợi ý địa điểm, dùng ở Tổng quan và Lịch trình. */
export function AiBanner({ destination, onPress }: { destination: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`AI gợi ý địa điểm ở ${destination}`}
      onPress={onPress}
      style={({ pressed }) => [styles.box, pressed && styles.pressed]}>
      <View style={styles.icon}>
        <Icon name="sparkle" color={colors.navy} size={22} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>AI gợi ý địa điểm</Text>
        <Text style={styles.text} numberOfLines={2}>
          Tìm nơi nên đến ở {destination} rồi thêm thẳng vào lịch
        </Text>
      </View>
      <Icon name="forward" color={colors.onPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.navy,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow.card,
  },
  pressed: { opacity: 0.9 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
  title: { fontSize: fontSize.body, fontWeight: '700', color: colors.onPrimary },
  text: { fontSize: fontSize.caption, color: colors.onNavyMuted, lineHeight: 18 },
});
