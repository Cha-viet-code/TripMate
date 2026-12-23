import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { coverFor } from '../assets/images';
import { enumerateDates, todayInVietnam } from '../lib/dates';
import { formatDateRange, formatVnd } from '../lib/format';
import { tripPhase, tripPhaseLabel, type TripPhase } from '../lib/tripPhase';
import type { Trip } from '../types/domain';
import { colors, fontSize, hues, radius, shadow, spacing } from '../theme';
import { Cover } from './Cover';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { SyncBadge } from './SyncBadge';

/** Màu nhãn trạng thái; nội dung nhãn đã nói rõ trạng thái bằng chữ. */
const PHASE_STYLE: Record<TripPhase, { color: string; backgroundColor: string }> = {
  ongoing: { color: hues.leaf.onSolid, backgroundColor: hues.leaf.solid },
  upcoming: { color: hues.mango.onSolid, backgroundColor: hues.mango.solid },
  past: { color: colors.textMuted, backgroundColor: colors.surface },
};

interface Props {
  trip: Trip;
  onPress: () => void;
}

/** Thẻ chuyến: ảnh bìa theo kiểu điểm đến, trạng thái, ngày, số người và ngân sách. */
export function TripCard({ trip, onPress }: Props) {
  const days = enumerateDates(trip.startDate, trip.endDate).length;
  const today = todayInVietnam();
  const badge = PHASE_STYLE[tripPhase(trip, today)];
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`Mở chuyến ${trip.title}, ${tripPhaseLabel(trip, today)}`}
      onPress={onPress}
      style={styles.card}>
      <Cover source={coverFor(trip.destination)} style={styles.cover}>
        <View style={styles.coverTop}>
          <Text style={[styles.phase, badge]}>{tripPhaseLabel(trip, today)}</Text>
          {trip.pending ? <SyncBadge /> : null}
        </View>
        <View>
          <Text style={styles.title} numberOfLines={2}>
            {trip.title}
          </Text>
          <View style={styles.line}>
            <Icon name="pin" size={16} color={colors.accent} />
            <Text style={styles.destination} numberOfLines={1}>
              {trip.destination}
            </Text>
          </View>
        </View>
      </Cover>
      <View style={styles.body}>
        <View style={styles.line}>
          <Icon name="calendar" size={18} color={hues.pink.solid} />
          <Text style={styles.meta}>
            {formatDateRange(trip.startDate, trip.endDate)} · {days} ngày
          </Text>
        </View>
        <View style={styles.footer}>
          <View style={styles.line}>
            <Icon name="users" size={18} color={hues.violet.solid} />
            <Text style={styles.meta}>{trip.travelerCount} người</Text>
          </View>
          <Text style={styles.budget} numberOfLines={1}>
            {trip.budgetVnd > 0 ? `Ngân sách ${formatVnd(trip.budgetVnd)}` : 'Chưa đặt ngân sách'}
          </Text>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, marginBottom: spacing.md, ...shadow.card },
  cover: { height: 188, padding: spacing.md, justifyContent: 'space-between', backgroundColor: colors.ink, borderRadius: radius.lg },
  coverTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  phase: {
    fontSize: fontSize.caption,
    fontWeight: '700',
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  title: { fontSize: fontSize.title, fontWeight: '800', color: colors.onPrimary },
  destination: { fontSize: fontSize.small, color: colors.onPrimary, fontWeight: '600', flexShrink: 1 },
  body: { padding: spacing.md, gap: spacing.sm },
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
  meta: { fontSize: fontSize.small, color: colors.text, fontWeight: '500' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  budget: { fontSize: fontSize.small, fontWeight: '700', color: hues.coral.ink, flexShrink: 1 },
});
