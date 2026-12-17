import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, fontSize, radius, shadow, spacing } from '../theme';

interface Props {
  title?: string;
  /** Chữ nhỏ bên phải tiêu đề, ví dụ "Đã chi 23%". */
  aside?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Thẻ trắng bo góc dùng cho các khối nội dung. */
export function Card({ title, aside, children, style }: Props) {
  return (
    <View style={[styles.card, style]}>
      {title ? (
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          {aside ? <Text style={styles.aside}>{aside}</Text> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm, ...shadow.card },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs },
  title: { fontSize: fontSize.subtitle, fontWeight: '700', color: colors.text, flexShrink: 1 },
  aside: { fontSize: fontSize.small, color: colors.textMuted, fontWeight: '600' },
});
