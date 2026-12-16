import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { StatusBanner } from '../../components/StatusBanner';
import { enumerateDates, todayInVietnam } from '../../lib/dates';
import { formatDate, formatDateRange, formatVnd } from '../../lib/format';
import { balance, totalSpent } from '../../lib/money';
import { dayProgress } from '../../lib/progress';
import type { TripTabScreenProps } from '../../navigation/types';
import { colors, fontSize, spacing } from '../../theme';
import { useUid } from '../auth/AuthContext';
import { useTripDetail } from './TripDetailContext';
import { archiveTrip } from './tripRepository';
import { OFFLINE_NOTICE } from './offline';

/** M05 · Tổng quan chuyến: thông tin, tiến độ, ngân sách, sửa và xóa khỏi danh sách. */
export function TripOverviewScreen({ navigation }: TripTabScreenProps<'Overview'>) {
  const uid = useUid();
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
    setArchiving(false);
    setConfirming(false);
    if (!r.ok) {
      setError(r.message);
      return;
    }
    navigation.popToTop();
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {fromCache ? <StatusBanner kind="warning" message={OFFLINE_NOTICE} /> : null}
      <View style={styles.card}>
        <Row label="Điểm đến" value={trip.destination} />
        <Row label="Thời gian" value={`${formatDateRange(trip.startDate, trip.endDate)} (${dates.length} ngày)`} />
        <Row label="Số người" value={`${trip.travelerCount} người`} />
        <Row label="Ngân sách" value={formatVnd(trip.budgetVnd)} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tiến độ</Text>
        {progress && focusDate ? (
          <Text style={styles.body}>
            {progress.total === 0
              ? `Ngày ${formatDate(focusDate)} chưa có hoạt động.`
              : `Ngày ${formatDate(focusDate)}: đã xong ${progress.done}/${progress.total} hoạt động`}
          </Text>
        ) : (
          <Text style={styles.body}>Đang tải lịch…</Text>
        )}
        {activities ? (
          <Text style={styles.muted}>Cả chuyến: {allDone}/{activities.length} hoạt động đã xong</Text>
        ) : null}
        <Button label="Xem lịch trình" variant="secondary" onPress={() => navigation.navigate('Schedule', { tripId: trip.id })} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Chi phí</Text>
        {spent !== null && left !== null ? (
          <>
            <Text style={styles.body}>Đã chi {formatVnd(spent)}</Text>
            <Text style={[styles.body, left < 0 && styles.over]}>
              {left < 0 ? `Vượt ngân sách ${formatVnd(-left)}` : `Còn lại ${formatVnd(left)}`}
            </Text>
          </>
        ) : (
          <Text style={styles.body}>Đang tải chi phí…</Text>
        )}
        <Button label="Xem chi phí" variant="secondary" onPress={() => navigation.navigate('Expenses', { tripId: trip.id })} />
      </View>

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

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.body}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md, backgroundColor: colors.background },
  card: { backgroundColor: colors.surface, borderRadius: spacing.sm, padding: spacing.md, gap: spacing.sm },
  cardTitle: { fontSize: fontSize.subtitle, fontWeight: '700', color: colors.text },
  row: { gap: 2 },
  body: { fontSize: fontSize.body, color: colors.text },
  muted: { fontSize: fontSize.caption, color: colors.textMuted },
  over: { color: colors.danger, fontWeight: '700' },
  actions: { gap: spacing.sm },
});
