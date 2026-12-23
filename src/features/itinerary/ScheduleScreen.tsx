import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AiBanner } from '../../components/AiBanner';
import { CheckMark } from '../../components/CheckMark';
import { EmptyState } from '../../components/EmptyState';
import { images } from '../../assets/images';
import { Fab } from '../../components/Fab';
import { Icon } from '../../components/Icon';
import { useBottomInset } from '../../components/useBottomInset';
import { LoadingView } from '../../components/LoadingView';
import { PressableScale } from '../../components/PressableScale';
import { ProgressBar } from '../../components/ProgressBar';
import { StatusBanner } from '../../components/StatusBanner';
import { SyncBadge } from '../../components/SyncBadge';
import { enumerateDates, todayInVietnam, weekdayShort } from '../../lib/dates';
import { formatDate } from '../../lib/format';
import { dayProgress } from '../../lib/progress';
import type { TripTabScreenProps } from '../../navigation/types';
import type { Activity } from '../../types/domain';
import { colors, fontSize, hueAt, radius, shadow, spacing, touchTarget, type HueColors } from '../../theme';
import { useUid } from '../auth/AuthContext';
import { useTripDetail } from '../trips/TripDetailContext';
import { OFFLINE_NOTICE } from '../trips/offline';
import { setActivityDone } from './activityRepository';

/** M06 · Lịch theo ngày: lọc ngày, sắp theo giờ, đánh dấu hoàn thành. */
export function ScheduleScreen({ navigation, route }: TripTabScreenProps<'Schedule'>) {
  const uid = useUid();
  const bottom = useBottomInset();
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

  /** Mỗi ngày của chuyến một tông màu, dùng cho ô ngày và dòng thời gian bên dưới. */
  const hue = hueAt(dates.indexOf(date));

  const percent = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <View style={styles.container}>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityLabel="Chọn ngày"
          contentContainerStyle={styles.days}>
          {dates.map((d, i) => {
            const active = d === date;
            const c = hueAt(i);
            const textColor = { color: active ? c.onSolid : c.ink };
            const has = (activities ?? []).some(a => a.date === d);
            return (
              <PressableScale
                key={d}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Ngày ${i + 1}, ${weekdayShort(d)} ${formatDate(d)}`}
                onPress={() => setDate(d)}
                style={[styles.day, { backgroundColor: active ? c.solid : c.soft }, active && styles.dayActive]}>
                <Text style={[styles.dayIndex, textColor]}>Ngày {i + 1}</Text>
                <Text style={[styles.dayDate, textColor]}>{formatDate(d).slice(0, 5)}</Text>
                <Text style={[styles.dayWeek, textColor]}>{weekdayShort(d)}</Text>
                <View style={[styles.dot, has && { backgroundColor: active ? c.onSolid : c.solid }]} />
              </PressableScale>
            );
          })}
        </ScrollView>
      </View>

      {!activities ? (
        <LoadingView message="Đang tải lịch…" />
      ) : (
        <FlatList
          data={ofDay}
          keyExtractor={a => a.id}
          ListHeaderComponent={
            <>
              {fromCache ? <StatusBanner kind="warning" message={OFFLINE_NOTICE} /> : null}
              {activitiesError ? <StatusBanner kind="error" message={activitiesError.message} /> : null}
              {toggleError ? <StatusBanner kind="error" message={toggleError} /> : null}
              <View style={styles.ai}>
                <AiBanner
                  destination={trip.destination}
                  onPress={() => navigation.navigate('PlaceSuggestions', { tripId: trip.id, date })}
                />
              </View>
              {progress.total > 0 ? (
                <View style={styles.progress}>
                  <View style={styles.progressTop}>
                    <Text style={styles.progressText} accessibilityLiveRegion="polite">
                      {formatDate(date)} · đã xong {progress.done}/{progress.total}
                    </Text>
                    <Text style={[styles.progressPct, { color: hue.ink }]}>{percent}%</Text>
                  </View>
                  <ProgressBar percent={percent} color={hue.solid} trackColor={hue.soft} />
                </View>
              ) : null}
            </>
          }
          renderItem={({ item, index }) => (
            <ActivityRow activity={item} hue={hue} last={index === ofDay.length - 1} onToggle={() => toggle(item)} onOpen={() => openForm(item.id)} />
          )}
          ListEmptyComponent={
            <EmptyState
              image={images.emptySchedule}
              title="Ngày này còn trống"
              message={`Ngày ${formatDate(date)} chưa có hoạt động.`}
              actionLabel="Thêm hoạt động"
              onAction={() => openForm()}
            />
          }
          contentContainerStyle={[styles.list, { paddingBottom: 96 + bottom }]}
        />
      )}
      {activities && ofDay.length > 0 ? <Fab label="Thêm hoạt động" onPress={() => openForm()} /> : null}
    </View>
  );
}

interface ActivityRowProps {
  activity: Activity;
  hue: HueColors;
  last: boolean;
  onToggle: () => void;
  onOpen: () => void;
}

function ActivityRow({ activity, hue, last, onToggle, onOpen }: ActivityRowProps) {
  return (
    <View style={styles.timeline}>
      <View style={styles.timeCol}>
        <Text style={[styles.time, { color: hue.ink }]}>{activity.startTime}</Text>
        <View style={[styles.node, { borderColor: hue.solid }, activity.isDone && { backgroundColor: hue.solid }]} />
        {last ? null : <View style={[styles.rail, { backgroundColor: hue.solid }]} />}
      </View>
      <View style={[styles.row, activity.isDone && styles.rowDone]}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Sửa ${activity.title}`} onPress={onOpen} style={styles.rowBody}>
          <Text style={[styles.title, activity.isDone && styles.done]} numberOfLines={2}>{activity.title}</Text>
          {activity.locationText ? (
            <View style={styles.place}>
              <Icon name="pin" size={14} color={hue.ink} />
              <Text style={styles.meta} numberOfLines={1}>{activity.locationText}</Text>
            </View>
          ) : null}
          {activity.note ? <Text style={styles.note} numberOfLines={2}>{activity.note}</Text> : null}
          {activity.pending ? (
            <View style={styles.badge}>
              <SyncBadge />
            </View>
          ) : null}
        </Pressable>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: activity.isDone }}
          accessibilityLabel={`${activity.isDone ? 'Bỏ đánh dấu' : 'Đánh dấu đã xong'}: ${activity.title}`}
          onPress={onToggle}
          style={styles.checkHit}>
          <CheckMark checked={activity.isDone} color={hue.solid} onColor={hue.onSolid} radius={radius.full} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ai: { marginBottom: spacing.md },
  container: { flex: 1, backgroundColor: colors.background },
  days: { gap: spacing.sm, paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.md },
  day: {
    width: 68,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.lg,
    gap: 2,
  },
  dayActive: { ...shadow.raised },
  dayIndex: { fontSize: 11, fontWeight: '600' },
  dayDate: { fontSize: fontSize.subtitle, fontWeight: '800' },
  dayWeek: { fontSize: fontSize.caption },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 2, backgroundColor: 'transparent' },
  list: { flexGrow: 1, padding: spacing.md, paddingTop: spacing.sm },
  progress: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
    ...shadow.card,
  },
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressText: { fontSize: fontSize.small, color: colors.text, fontWeight: '600' },
  progressPct: { fontSize: fontSize.small, fontWeight: '800' },
  timeline: { flexDirection: 'row', gap: spacing.sm },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.sm + 4,
    ...shadow.card,
  },
  rowDone: { opacity: 0.85 },
  timeCol: { width: 52, alignItems: 'center', paddingTop: spacing.md },
  node: {
    width: 14,
    height: 14,
    marginTop: spacing.sm,
    borderRadius: 7,
    borderWidth: 3,
    backgroundColor: colors.surface,
  },
  rail: { flex: 1, width: 3, marginTop: spacing.xs, marginBottom: -spacing.sm, borderRadius: 2, opacity: 0.35 },
  place: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  time: { fontSize: fontSize.body, fontWeight: '800' },
  rowBody: { flex: 1, paddingVertical: spacing.md, paddingHorizontal: spacing.md, minHeight: touchTarget, gap: 2 },
  title: { fontSize: fontSize.body, color: colors.text, fontWeight: '700' },
  done: { textDecorationLine: 'line-through', color: colors.textMuted },
  meta: { fontSize: fontSize.small, color: colors.textMuted, flexShrink: 1 },
  note: { fontSize: fontSize.caption, color: colors.text, marginTop: 2 },
  badge: { flexDirection: 'row', marginTop: spacing.xs },
  checkHit: { width: touchTarget + 8, alignItems: 'center', justifyContent: 'center' },
});
