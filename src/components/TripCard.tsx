import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { enumerateDates } from '../lib/dates';
import { formatDateRange, formatVnd } from '../lib/format';
import type { Trip } from '../types/domain';
import { colors, fontSize, radius, shadow, spacing } from '../theme';
import { SyncBadge } from './SyncBadge';

interface Props {
  trip: Trip;
  onPress: () => void;
}

export function TripCard({ trip, onPress }: Props) {
  const days = enumerateDates(trip.startDate, trip.endDate).length;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Mở chuyến ${trip.title}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.stripe} />
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={styles.title} numberOfLines={2}>
            {trip.title}
          </Text>
          {trip.pending ? <SyncBadge /> : null}
        </View>
        <Text style={styles.destination} numberOfLines={1}>
          {trip.destination}
        </Text>
        <Text style={styles.dates}>
          {formatDateRange(trip.startDate, trip.endDate)} · {days} ngày
        </Text>
        <View style={styles.footer}>
          <Text style={styles.chip}>{trip.travelerCount} người</Text>
          <Text style={styles.budget}>Ngân sách {formatVnd(trip.budgetVnd)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...shadow.card,
  },
  pressed: { opacity: 0.9 },
  stripe: { width: 6, backgroundColor: colors.accent },
  body: { flex: 1, padding: spacing.md, gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  title: { fontSize: fontSize.subtitle, fontWeight: '700', color: colors.text, flexShrink: 1 },
  destination: { fontSize: fontSize.small, color: colors.textMuted },
  dates: { fontSize: fontSize.small, color: colors.text, marginTop: spacing.xs },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  chip: {
    fontSize: fontSize.caption,
    fontWeight: '600',
    color: colors.navy,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  budget: { fontSize: fontSize.small, fontWeight: '700', color: colors.primary, flexShrink: 1 },
});
