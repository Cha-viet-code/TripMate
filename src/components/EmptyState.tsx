import React from 'react';
import { Image, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { Button } from './Button';
import type { IconName } from '../assets/images';
import { Icon } from './Icon';
import { colors, fontSize, hues, radius, spacing } from '../theme';

interface Props {
  /** Dòng đậm phía trên (tùy chọn). */
  title?: string;
  message: string;
  /** Icon trong vòng tròn khi không có hình minh hoạ. */
  icon?: IconName;
  /** Hình minh hoạ; có thì thay cho vòng tròn icon. */
  image?: ImageSourcePropType;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, message, icon = 'suitcase', image, actionLabel, onAction }: Props) {
  return (
    <View style={styles.wrap}>
      {image ? (
        <Image source={image} style={styles.image} resizeMode="contain" accessibilityIgnoresInvertColors />
      ) : (
        <View style={styles.circle}>
          <Icon name={icon} size={34} color={hues.mango.ink} />
        </View>
      )}
      {title ? <Text style={styles.title}>{title}</Text> : null}
      <Text style={styles.text}>{message}</Text>
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <Button label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xl, alignItems: 'center', gap: spacing.sm },
  circle: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    backgroundColor: hues.mango.soft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  image: { width: 240, height: 180 },
  title: { fontSize: fontSize.subtitle, fontWeight: '700', color: colors.text, textAlign: 'center' },
  text: { fontSize: fontSize.body, color: colors.textMuted, textAlign: 'center', lineHeight: 22 },
  action: { alignSelf: 'stretch', marginTop: spacing.md },
});
