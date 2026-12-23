import React, { useMemo } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Cover } from '../../components/Cover';
import { EmptyState } from '../../components/EmptyState';
import { coverFor, images, type IconName } from '../../assets/images';
import { HeroScene } from '../../components/HeroScene';
import { Fab } from '../../components/Fab';
import { Icon } from '../../components/Icon';
import { LoadingView } from '../../components/LoadingView';
import { PressableScale } from '../../components/PressableScale';
import { RoundButton } from '../../components/RoundButton';
import { StatusBarStrip } from '../../components/StatusBarStrip';
import { StatusBanner } from '../../components/StatusBanner';
import { TripCard } from '../../components/TripCard';
import { todayInVietnam } from '../../lib/dates';
import { FEATURED_DESTINATIONS } from '../../lib/presets';
import { sortByPhase } from '../../lib/tripPhase';
import type { TripScreenProps } from '../../navigation/types';
import { colors, eyebrow, fontSize, gradient, hues, radius, shadow, spacing, type Hue } from '../../theme';
import { useAuth, useUid } from '../auth/AuthContext';
import { signOut } from '../auth/authRepository';
import { useActiveTrips } from './hooks';
import { OFFLINE_NOTICE } from './offline';

/** M03 · Danh sách chuyến (chỉ chuyến status = active). */
export function TripListScreen({ navigation }: TripScreenProps<'TripList'>) {
  const uid = useUid();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { data, loading, error, fromCache, retry } = useActiveTrips(uid);
  const today = todayInVietnam();
  const trips = useMemo(() => sortByPhase(data ?? [], today), [data, today]);

  if (loading && !data) {
    return (
      <View style={styles.container}>
        <LoadingView message="Đang tải chuyến đi…" />
        <StatusBarStrip />
      </View>
    );
  }

  const create = (destination?: string) => navigation.navigate('TripForm', { destination });
  const count = trips.length;

  return (
    <View style={styles.container}>
      <FlatList
        data={trips}
        keyExtractor={t => t.id}
        ListHeaderComponent={
          <>
            <HeroScene style={[styles.hero, { paddingTop: insets.top + spacing.sm }]}>
              <View style={styles.heroTop}>
                <RoundButton icon="logout" label="Đăng xuất" onPress={() => signOut()} />
              </View>
              <View>
                <Text style={styles.hello} numberOfLines={1}>
                  Xin chào{user?.email ? `, ${user.email.split('@')[0]}` : ''}
                </Text>
                <Text style={styles.heroTitle}>Hôm nay mình{'\n'}lên kế hoạch đi đâu?</Text>
                <Text style={styles.heroText}>
                  {count > 0 ? `Bạn có ${count} chuyến đi` : 'Lịch trình, chi phí, hành lý ở cùng một nơi'}
                </Text>
              </View>
            </HeroScene>

            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Lên kế hoạch chuyến mới: điểm đến, ngày đi, số người"
              onPress={() => create()}
              style={styles.planner}>
              <PlannerItem icon="pin" hue="coral" label="Điểm đến" />
              <View style={styles.plannerDivider} />
              <PlannerItem icon="calendar" hue="mango" label="Ngày đi" />
              <View style={styles.plannerDivider} />
              <PlannerItem icon="users" hue="violet" label="Số người" />
              <View style={styles.plannerGo}>
                <Icon name="forward" color={colors.onPrimary} size={22} />
              </View>
            </PressableScale>

            <View style={styles.sectionHead}>
              <Text style={eyebrow}>Gợi ý điểm đến</Text>
              <Text style={styles.sectionTitle}>Cảm hứng cho chuyến tới</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.destinations}>
              {FEATURED_DESTINATIONS.map(d => (
                <PressableScale
                  key={d.name}
                  accessibilityRole="button"
                  accessibilityLabel={`Tạo chuyến đi ${d.name}`}
                  onPress={() => create(d.name)}
                  style={styles.destinationShadow}>
                  <Cover source={coverFor(d.name)} style={styles.destination}>
                    <Text style={styles.destinationName}>{d.name}</Text>
                    <Text style={styles.destinationText} numberOfLines={2}>{d.blurb}</Text>
                  </Cover>
                </PressableScale>
              ))}
            </ScrollView>

            <View style={styles.pad}>
              {error && !data ? (
                <StatusBanner kind="error" message={error.message} actionLabel="Thử lại" onAction={retry} />
              ) : null}
              {fromCache ? <StatusBanner kind="warning" message={OFFLINE_NOTICE} /> : null}
            </View>
            {count > 0 ? (
              <View style={styles.sectionHead}>
                <Text style={eyebrow}>Hành trình</Text>
                <Text style={styles.sectionTitle}>Chuyến đi của tôi</Text>
              </View>
            ) : null}
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.pad}>
            <TripCard trip={item} onPress={() => navigation.navigate('TripDetail', { tripId: item.id })} />
          </View>
        )}
        ListEmptyComponent={
          error ? undefined : (
            <EmptyState
              image={images.emptyTrips}
              title="Chưa có chuyến đi nào"
              message="Tạo chuyến đầu tiên để lập lịch theo ngày và theo dõi chi phí."
              actionLabel="Tạo chuyến"
              onAction={() => create()}
            />
          )
        }
        contentContainerStyle={{ paddingBottom: insets.bottom + 96 }}
      />
      {/* Trùng màu đỉnh ảnh bìa: khi cuộn, nội dung không lẫn với giờ và pin. */}
      <StatusBarStrip />
      {count > 0 ? <Fab label="Tạo chuyến" onPress={() => create()} /> : null}
    </View>
  );
}

function PlannerItem({ icon, hue, label }: { icon: IconName; hue: Hue; label: string }) {
  return (
    <View style={styles.plannerItem}>
      <View style={[styles.plannerIcon, { backgroundColor: hues[hue].solid }]}>
        <Icon name={icon} size={18} color={hues[hue].onSolid} />
      </View>
      <Text style={styles.plannerText} numberOfLines={1}>{label}</Text>
    </View>
  );
}

const PLANNER_HEIGHT = 84;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: spacing.md },
  hero: {
    minHeight: 372,
    paddingHorizontal: spacing.lg,
    paddingBottom: PLANNER_HEIGHT / 2 + spacing.lg,
    justifyContent: 'space-between',
    backgroundColor: colors.ink,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  heroTop: { alignItems: 'flex-end' },
  hello: { fontSize: fontSize.body, fontWeight: '600', color: colors.onPrimary, marginBottom: spacing.xs },
  heroTitle: { fontSize: fontSize.display, lineHeight: 38, fontWeight: '800', color: colors.onPrimary },
  heroText: { fontSize: fontSize.small, color: colors.onDarkMuted, marginTop: spacing.sm },
  planner: {
    flexDirection: 'row',
    alignItems: 'center',
    height: PLANNER_HEIGHT,
    marginTop: -PLANNER_HEIGHT / 2,
    marginHorizontal: spacing.md,
    paddingHorizontal: spacing.sm + 4,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    ...shadow.raised,
  },
  plannerItem: { flex: 1, alignItems: 'center', gap: spacing.xs },
  plannerIcon: { width: 34, height: 34, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  plannerText: { fontSize: fontSize.caption, fontWeight: '600', color: colors.text },
  plannerDivider: { width: 1, height: 32, backgroundColor: colors.border },
  plannerGo: {
    width: 52,
    height: 52,
    marginLeft: spacing.xs,
    borderRadius: radius.full,
    ...gradient('sunset'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHead: { paddingHorizontal: spacing.md, marginTop: spacing.lg, marginBottom: spacing.md, gap: 2 },
  sectionTitle: { fontSize: fontSize.title, fontWeight: '800', color: colors.text },
  destinations: { paddingHorizontal: spacing.md, gap: spacing.sm + 4, paddingBottom: spacing.md },
  destinationShadow: { borderRadius: radius.lg, ...shadow.raised },
  destination: {
    width: 160,
    height: 204,
    padding: spacing.md,
    justifyContent: 'flex-end',
    borderRadius: radius.lg,
    backgroundColor: colors.ink,
  },
  destinationName: { fontSize: fontSize.subtitle, fontWeight: '800', color: colors.onPrimary },
  destinationText: { fontSize: fontSize.caption, color: colors.onDarkMuted, marginTop: 2 },
});
