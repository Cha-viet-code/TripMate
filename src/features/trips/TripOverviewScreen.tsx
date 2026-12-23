import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AiBanner } from '../../components/AiBanner';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Icon } from '../../components/Icon';
import { useBottomInset } from '../../components/useBottomInset';
import { ProgressBar } from '../../components/ProgressBar';
import { StatusBanner } from '../../components/StatusBanner';
import { enumerateDates, todayInVietnam } from '../../lib/dates';
import { formatDate, formatDateRange, formatVnd } from '../../lib/format';
import { balance, totalSpent } from '../../lib/money';
import { dayProgress } from '../../lib/progress';
import type { IconName } from '../../assets/images';
import type { TripTabScreenProps } from '../../navigation/types';
import { colors, fontSize, hues, radius, spacing, type Hue } from '../../theme';
import { BudgetSummary } from '../expenses/BudgetSummary';
import { cancelTripReminders } from '../reminders/reminderService';
import { ReminderCard } from '../reminders/ReminderCard';
import { useUid } from '../auth/AuthContext';
import { useTripDetail } from './TripDetailContext';
import { archiveTrip } from './tripRepository';
import { OFFLINE_NOTICE } from './offline';

/** M05 · Tổng quan chuyến: thông tin, tiến độ, ngân sách, sửa và xóa khỏi danh sách. */
export function TripOverviewScreen({ navigation }: TripTabScreenProps<'Overview'>) {
  const uid = useUid();
  const bottom = useBottomInset();
  const { trip, activities, expenses, fromCache, markLeaving } = useTripDetail();
  const [confirming, setConfirming] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dates = enumerateDates(trip.startDate, trip.endDate);
  const today = todayInVietnam();
  const focusDate = dates.includes(today) ? today : dates[0];
  const progress = activities && focusDate ? dayProgress(activities, focusDate) : null;
  const allDone = activities?.filter(a => a.isDone).length ?? 0;
  const spent = expenses ? totalSpent(expenses) : null;
  const left = expenses ? balance(trip.budgetVnd, expenses) : null;

  const onArchive = async () => {
    setArchiving(true);
    markLeaving();
    const r = await archiveTrip(uid, trip.id);
    if (r.ok) {
      await cancelTripReminders(trip.id).catch(() => {});
    }
    setArchiving(false);
    setConfirming(false);
    if (!r.ok) {
      setError(r.message);
      return;
    }
    navigation.popToTop();
  };

  const upcoming = activities && focusDate
    ? activities.filter(x => x.date === focusDate && !x.isDone).slice(0, 3)
    : [];
  const isToday = focusDate === today;

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xl + bottom }]}>
      {fromCache ? <StatusBanner kind="warning" message={OFFLINE_NOTICE} /> : null}

      <View style={styles.stats}>
        <Stat icon="calendar" hue="coral" label="Số ngày" value={String(dates.length)} />
        <Stat icon="users" hue="violet" label="Số người" value={String(trip.travelerCount)} />
        <Stat icon="check" hue="leaf" label="Hoạt động" value={activities ? `${allDone}/${activities.length}` : '…'} />
      </View>

      <Card title="Thông tin chuyến" icon="pin" hue="pink">
        <Row label="Điểm đến" value={trip.destination} />
        <Row label="Thời gian" value={`${formatDateRange(trip.startDate, trip.endDate)} (${dates.length} ngày)`} />
        <Row label="Số người" value={`${trip.travelerCount} người`} />
        <Row label="Ngân sách" value={trip.budgetVnd > 0 ? formatVnd(trip.budgetVnd) : 'Chưa đặt'} last />
      </Card>

      <Card
        icon="clock"
        hue="sky"
        title={focusDate ? `${isToday ? 'Hôm nay' : 'Ngày đầu'} · ${formatDate(focusDate)}` : 'Tiến độ'}
        aside={progress && progress.total > 0 ? `${Math.round((progress.done / progress.total) * 100)}%` : undefined}>
        {progress && focusDate ? (
          progress.total === 0 ? (
            <Text style={styles.muted}>Ngày {formatDate(focusDate)} chưa có hoạt động.</Text>
          ) : (
            <>
              <Text style={styles.body}>
                Ngày {formatDate(focusDate)}: đã xong {progress.done}/{progress.total} hoạt động
              </Text>
              <ProgressBar percent={(progress.done / progress.total) * 100} color={colors.success} trackColor={colors.successSurface} />
              {upcoming.map(x => (
                <View key={x.id} style={styles.upcoming}>
                  <Text style={styles.time}>{x.startTime}</Text>
                  <Text style={styles.body} numberOfLines={1}>{x.title}</Text>
                </View>
              ))}
            </>
          )
        ) : (
          <Text style={styles.muted}>Đang tải lịch…</Text>
        )}
        <Button label="Xem lịch trình" variant="secondary" onPress={() => navigation.navigate('Schedule', { tripId: trip.id })} />
      </Card>

      <ReminderCard tripId={trip.id} activities={activities} />

      <AiBanner destination={trip.destination} onPress={() => navigation.navigate('PlaceSuggestions', { tripId: trip.id })} />

      {spent !== null && left !== null && expenses ? (
        <View style={styles.budget}>
          <BudgetSummary budgetVnd={trip.budgetVnd} expenses={expenses} />
          <Button label="Xem chi phí" variant="secondary" onPress={() => navigation.navigate('Expenses', { tripId: trip.id })} />
        </View>
      ) : (
        <Card title="Chi phí" icon="wallet">
          <Text style={styles.muted}>Đang tải chi phí…</Text>
        </Card>
      )}

      {error ? <StatusBanner kind="error" message={error} /> : null}
      <View style={styles.actions}>
        <Button label="Sửa chuyến" onPress={() => navigation.navigate('TripForm', { tripId: trip.id })} />
        <Button label="Xóa khỏi danh sách" variant="danger" onPress={() => setConfirming(true)} />
      </View>

      <ConfirmDialog
        visible={confirming}
        title="Xóa chuyến khỏi danh sách?"
        message={`"${trip.title}" sẽ biến mất khỏi danh sách cùng lịch trình và chi phí của chuyến.`}
        confirmLabel="Xóa khỏi danh sách"
        loading={archiving}
        onCancel={() => setConfirming(false)}
        onConfirm={onArchive}
      />
    </ScrollView>
  );
}

function Stat({ icon, hue, label, value }: { icon: IconName; hue: Hue; label: string; value: string }) {
  const c = hues[hue];
  return (
    <View style={[styles.stat, { backgroundColor: c.soft }]}>
      <View style={[styles.statIcon, { backgroundColor: c.solid }]}>
        <Icon name={icon} color={c.onSolid} />
      </View>
      <Text style={[styles.statValue, { color: c.ink }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: c.ink }]}>{label}</Text>
    </View>
  );
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: {
    flex: 1,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: 2,
  },
  statIcon: { width: 40, height: 40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
  statValue: { fontSize: fontSize.title, fontWeight: '800' },
  statLabel: { fontSize: fontSize.caption, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md, paddingVertical: spacing.sm },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: fontSize.small, color: colors.textMuted },
  rowValue: { fontSize: fontSize.small, color: colors.text, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  body: { fontSize: fontSize.body, color: colors.text, flexShrink: 1 },
  muted: { fontSize: fontSize.small, color: colors.textMuted },
  upcoming: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  time: {
    fontSize: fontSize.caption,
    fontWeight: '700',
    color: hues.sky.ink,
    backgroundColor: hues.sky.soft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  budget: { gap: spacing.sm },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
});
