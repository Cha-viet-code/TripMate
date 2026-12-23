import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { covers } from '../assets/images';
import { enumerateDates, todayInVietnam } from '../lib/dates';
import { formatDateRange, formatVnd } from '../lib/format';
import { tripKind } from '../lib/packing';
import { tripPhase, tripPhaseLabel } from '../lib/tripPhase';
import type { Trip } from '../types/domain';
import { colors, fontSize, radius, shadow, spacing } from '../theme';
import { Cover } from './Cover';
import { Icon } from './Icon';
import { SyncBadge } from './SyncBadge';

interface Props {
  trip: Trip;
  onPress: () => void;
}

/** Thẻ chuyến: ảnh bìa theo kiểu điểm đến, trạng thái, ngày, số người và ngân sách. */
export function TripCard({ trip, onPress }: Props) {
  const days = enumerateDates(trip.startDate, trip.endDate).length;
  const today = todayInVietnam();
  const past = tripPhase(trip, today) === 'past';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Mở chuyến ${trip.title}, ${tripPhaseLabel(trip, today)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Cover source={covers[tripKind(trip.destination)]} style={styles.cover}>
        <View style={styles.coverTop}>
          <Text style={[styles.phase, past && styles.phasePast]}>{tripPhaseLabel(trip, today)}</Text>
          {trip.pending ? <SyncBadge /> : null}
        </View>
        <View>
          <Text style={styles.title} numberOfLines={2}>
            {trip.title}
          </Text>
          <View style={styles.line}>
            <Icon name="pin" size={16} color={colors.primaryContainer} />
            <Text style={styles.destination} numberOfLines={1}>
              {trip.destination}
            </Text>
          </View>
        </View>
      </Cover>
      <View style={styles.body}>
        <View style={styles.line}>
          <Icon name="calendar" size={18} />
          <Text style={styles.meta}>
            {formatDateRange(trip.startDate, trip.endDate)} · {days} ngày
          </Text>
        </View>
        <View style={styles.footer}>
          <View style={styles.line}>
            <Icon name="users" size={18} />
            <Text style={styles.meta}>{trip.travelerCount} người</Text>
          </View>
          <Text style={styles.budget} numberOfLines={1}>
            {trip.budgetVnd > 0 ? `Ngân sách ${formatVnd(trip.budgetVnd)}` : 'Chưa đặt ngân sách'}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, marginBottom: spacing.md, ...shadow.card },
  pressed: { opacity: 0.92 },
  cover: { height: 172, padding: spacing.md, justifyContent: 'space-between', backgroundColor: colors.navy, borderRadius: radius.lg },
  coverTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  phase: {
    fontSize: fontSize.caption,
    fontWeight: '700',
    color: colors.primary,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  phasePast: { color: colors.textMuted },
  title: { fontSize: fontSize.title, fontWeight: '800', color: colors.onPrimary },
  destination: { fontSize: fontSize.small, color: colors.primaryContainer, fontWeight: '600', flexShrink: 1 },
  body: { padding: spacing.md, gap: spacing.sm },
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
  meta: { fontSize: fontSize.small, color: colors.text, fontWeight: '500' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  budget: { fontSize: fontSize.small, fontWeight: '700', color: colors.primary, flexShrink: 1 },
});
