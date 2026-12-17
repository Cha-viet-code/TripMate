import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { colors, fontSize, radius, spacing } from '../theme';

/** Nhãn "Đang đồng bộ" cho bản ghi đang chờ máy chủ xác nhận (T08). */
export function SyncBadge() {
  return <Text style={styles.badge}>Đang đồng bộ</Text>;
}

const styles = StyleSheet.create({
  badge: {
    fontSize: fontSize.caption - 1,
    fontWeight: '600',
    color: colors.warning,
    backgroundColor: colors.warningSurface,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
});
