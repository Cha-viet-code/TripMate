import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName } from '../assets/images';
import { colors, fontSize, hues, radius, shadow, spacing, type Hue } from '../theme';
import { Icon } from './Icon';

interface Props {
  title?: string;
  /** Chữ nhỏ bên phải tiêu đề, ví dụ "Đã chi 23%". */
  aside?: string;
  icon?: IconName;
  /** Tông màu của vòng icon. */
  hue?: Hue;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Thẻ trắng bo góc dùng cho các khối nội dung. */
export function Card({ title, aside, icon, hue = 'teal', children, style }: Props) {
  return (
    <View style={[styles.card, style]}>
      {title ? (
        <View style={styles.header}>
          {icon ? (
            <View style={[styles.icon, { backgroundColor: hues[hue].solid }]}>
              <Icon name={icon} color={hues[hue].onSolid} />
            </View>
          ) : null}
          <Text style={styles.title}>{title}</Text>
          {aside ? <Text style={styles.aside}>{aside}</Text> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg - 4, gap: spacing.sm + 4, ...shadow.card },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 4 },
  title: { fontSize: fontSize.subtitle, fontWeight: '700', color: colors.text, flex: 1 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aside: { fontSize: fontSize.small, color: colors.textMuted, fontWeight: '600' },
});
