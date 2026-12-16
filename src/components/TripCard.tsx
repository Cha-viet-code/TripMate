import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDateRange, formatVnd } from '../lib/format';
import type { Trip } from '../types/domain';
import { colors, fontSize, spacing } from '../theme';
import { SyncBadge } from './SyncBadge';

interface Props {
  trip: Trip;
  onPress: () => void;
}

export function TripCard({ trip, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Mở chuyến ${trip.title}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.row}>
        <Text style={styles.title} numberOfLines={1}>
          {trip.title}
        </Text>
        {trip.pending ? <SyncBadge /> : null}
      </View>
      <Text style={styles.meta}>{trip.destination}</Text>
      <Text style={styles.meta}>
        {formatDateRange(trip.startDate, trip.endDate)} · {trip.travelerCount} người
      </Text>
      <Text style={styles.meta}>Ngân sách {formatVnd(trip.budgetVnd)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: spacing.sm, padding: spacing.md, marginBottom: spacing.sm, gap: spacing.xs },
  pressed: { opacity: 0.85 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  title: { fontSize: fontSize.subtitle, fontWeight: '700', color: colors.text, flexShrink: 1 },
  meta: { fontSize: fontSize.body, color: colors.text },
});
