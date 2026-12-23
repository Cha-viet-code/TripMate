import React from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { Cover } from '../../components/Cover';
import { useBottomInset } from '../../components/useBottomInset';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';

interface Props {
  heading: string;
  subheading?: string;
  children: React.ReactNode;
}

/** Khung chung của M01, M02: ảnh nền có logo, thẻ biểu mẫu trắng đè lên. */
export function AuthScreenLayout({ heading, subheading, children }: Props) {
  const insets = useSafeAreaInsets();
  const bottom = useBottomInset();
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: spacing.xl + bottom }]} keyboardShouldPersistTaps="handled">
        <Cover
          source={images.coverHero}
          style={[styles.hero, { paddingTop: insets.top + spacing.xl }]}>
          <Image source={images.logo} style={styles.logo} accessibilityLabel="Logo TripMate" />
          <Text style={styles.brand}>TripMate</Text>
          <Text style={styles.tagline}>Lịch theo ngày và chi phí cho chuyến đi tự túc</Text>
        </Cover>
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
  scroll: { flexGrow: 1 },
  hero: {
    minHeight: 320,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl + spacing.lg,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  logo: { width: 72, height: 72 },
  brand: { fontSize: fontSize.display, fontWeight: '800', color: colors.onPrimary, marginTop: spacing.sm },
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
