import React from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';

interface Props {
  heading: string;
  subheading?: string;
  children: React.ReactNode;
}

/** Khung chung của M01, M02: khối navy có logo, thẻ biểu mẫu trắng đè lên. */
export function AuthScreenLayout({ heading, subheading, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.hero, { paddingTop: insets.top + spacing.xl }]}>
          <View style={styles.bubbleLarge} />
          <View style={styles.bubbleSmall} />
          <Image source={images.logo} style={styles.logo} accessibilityLabel="Logo TripMate" />
          <Text style={styles.brand}>TripMate</Text>
          <Text style={styles.tagline}>Lịch theo ngày và chi phí cho chuyến đi tự túc</Text>
          <Image source={images.authHero} style={styles.heroArt} resizeMode="contain" accessibilityIgnoresInvertColors />
        </View>
        <View style={styles.card}>
          <Text style={styles.heading}>{heading}</Text>
          {subheading ? <Text style={styles.subheading}>{subheading}</Text> : null}
          <View style={styles.form}>{children}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, paddingBottom: spacing.xl },
  hero: {
    backgroundColor: colors.navy,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl + spacing.lg,
    borderBottomLeftRadius: radius.xl + 8,
    borderBottomRightRadius: radius.xl + 8,
    overflow: 'hidden',
  },
  bubbleLarge: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.primary,
    opacity: 0.55,
    top: -80,
    right: -70,
  },
  bubbleSmall: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.accent,
    opacity: 0.25,
    bottom: -40,
    left: -30,
  },
  logo: { width: 72, height: 72 },
  heroArt: { width: 360, maxWidth: '100%', height: 150, marginTop: spacing.md, marginBottom: -spacing.lg },
  brand: { fontSize: fontSize.display, fontWeight: '800', color: colors.onPrimary, marginTop: spacing.md },
  tagline: { fontSize: fontSize.small, color: colors.onNavyMuted, marginTop: spacing.xs, textAlign: 'center' },
  card: {
    marginHorizontal: spacing.md,
    marginTop: -spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadow.raised,
  },
  heading: { fontSize: fontSize.title, fontWeight: '700', color: colors.text },
  subheading: { fontSize: fontSize.small, color: colors.textMuted, marginTop: spacing.xs },
  form: { marginTop: spacing.lg },
});
