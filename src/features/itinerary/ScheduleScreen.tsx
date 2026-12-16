import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { ChipGroup } from '../../components/ChipGroup';
import { EmptyState } from '../../components/EmptyState';
import { LoadingView } from '../../components/LoadingView';
import { StatusBanner } from '../../components/StatusBanner';
import { SyncBadge } from '../../components/SyncBadge';
import { enumerateDates, todayInVietnam } from '../../lib/dates';
import { formatDate } from '../../lib/format';
import { dayProgress } from '../../lib/progress';
import type { TripTabScreenProps } from '../../navigation/types';
import type { Activity } from '../../types/domain';
import { colors, fontSize, spacing, touchTarget } from '../../theme';
import { useUid } from '../auth/AuthContext';
import { useTripDetail } from '../trips/TripDetailContext';
import { OFFLINE_NOTICE } from '../trips/offline';
import { setActivityDone } from './activityRepository';

/** M06 · Lịch theo ngày: lọc ngày, sắp theo giờ, đánh dấu hoàn thành. */
export function ScheduleScreen({ navigation, route }: TripTabScreenProps<'Schedule'>) {
  const uid = useUid();
  const { trip, activities, activitiesError, fromCache } = useTripDetail();
  const dates = useMemo(() => enumerateDates(trip.startDate, trip.endDate), [trip.startDate, trip.endDate]);

  const pickDefault = () => {
    const today = todayInVietnam();
    return dates.includes(today) ? today : dates[0] ?? trip.startDate;
  };
  const [date, setDate] = useState<string>(() =>
    route.params.date && dates.includes(route.params.date) ? route.params.date : pickDefault(),
  );
  const [toggleError, setToggleError] = useState<string | null>(null);

  // M07 lưu xong quay về đúng ngày đã chọn.
  useEffect(() => {
    if (route.params.date && dates.includes(route.params.date)) {
      setDate(route.params.date);
    }
  }, [route.params.date, dates]);

  // Nếu khoảng ngày của chuyến đổi khiến ngày đang xem không còn hợp lệ.
  useEffect(() => {
    if (!dates.includes(date) && dates.length > 0) {
      setDate(dates[0]);
    }
  }, [dates, date]);

  const ofDay = useMemo(() => (activities ?? []).filter(a => a.date === date), [activities, date]);
  const progress = dayProgress(activities ?? [], date);

  const toggle = async (a: Activity) => {
    setToggleError(null);
    const r = await setActivityDone(uid, trip.id, a.id, !a.isDone);
    if (!r.ok) {
      setToggleError(r.message);
    }
  };

  const openForm = (activityId?: string) =>
    navigation.navigate('ActivityForm', { tripId: trip.id, date, activityId });

  return (
    <View style={styles.container}>
      <ChipGroup
        accessibilityLabel="Chọn ngày"
        options={dates.map((d, i) => ({ value: d, label: `Ngày ${i + 1} · ${formatDate(d).slice(0, 5)}` }))}
        selected={date}
        onSelect={setDate}
      />
      {fromCache ? <StatusBanner kind="warning" message={OFFLINE_NOTICE} /> : null}
      {activitiesError ? <StatusBanner kind="error" message={activitiesError.message} /> : null}
      {toggleError ? <StatusBanner kind="error" message={toggleError} /> : null}

      {!activities ? (
        <LoadingView message="Đang tải lịch…" />
      ) : (
        <>
          {progress.total > 0 ? (
            <Text style={styles.progress} accessibilityLiveRegion="polite">
              {formatDate(date)} · đã xong {progress.done}/{progress.total}
            </Text>
          ) : null}
          <FlatList
            data={ofDay}
            keyExtractor={a => a.id}
            renderItem={({ item }) => (
              <ActivityRow activity={item} onToggle={() => toggle(item)} onOpen={() => openForm(item.id)} />
            )}
            ListEmptyComponent={
              <EmptyState
                message={`Ngày ${formatDate(date)} chưa có hoạt động.`}
                actionLabel="Thêm hoạt động"
                onAction={() => openForm()}
              />
            }
            contentContainerStyle={styles.list}
          />
          {ofDay.length > 0 ? <Button label="Thêm hoạt động" onPress={() => openForm()} /> : null}
        </>
      )}
    </View>
  );
}

function ActivityRow({ activity, onToggle, onOpen }: { activity: Activity; onToggle: () => void; onOpen: () => void }) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: activity.isDone }}
        accessibilityLabel={`${activity.isDone ? 'Bỏ đánh dấu' : 'Đánh dấu đã xong'}: ${activity.title}`}
        onPress={onToggle}
        style={styles.checkHit}>
        <View style={[styles.check, activity.isDone && styles.checkOn]}>
          {activity.isDone ? <Text style={styles.checkMark}>✓</Text> : null}
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Sửa ${activity.title}`} onPress={onOpen} style={styles.rowBody}>
        <View style={styles.rowTop}>
          <Text style={styles.time}>{activity.startTime}</Text>
          {activity.pending ? <SyncBadge /> : null}
        </View>
        <Text style={[styles.title, activity.isDone && styles.done]}>{activity.title}</Text>
        {activity.locationText ? <Text style={styles.meta}>{activity.locationText}</Text> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.md, gap: spacing.sm, backgroundColor: colors.background },
  progress: { fontSize: fontSize.body, color: colors.text, fontWeight: '600' },
  list: { flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: colors.surface, borderRadius: spacing.sm, marginBottom: spacing.sm },
  checkHit: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', margin: spacing.xs },
  check: { width: 24, height: 24, borderRadius: 4, borderWidth: 2, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.primary },
  checkMark: { color: colors.onPrimary, fontWeight: '700' },
  rowBody: { flex: 1, paddingVertical: spacing.sm, paddingRight: spacing.md, minHeight: touchTarget, gap: 2 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  time: { fontSize: fontSize.caption, color: colors.primary, fontWeight: '700' },
  title: { fontSize: fontSize.body, color: colors.text },
  done: { textDecorationLine: 'line-through', color: colors.textMuted },
  meta: { fontSize: fontSize.caption, color: colors.textMuted },
});
