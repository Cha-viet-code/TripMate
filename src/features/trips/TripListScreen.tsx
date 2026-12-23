import React, { useMemo } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Cover } from '../../components/Cover';
import { EmptyState } from '../../components/EmptyState';
import { covers, images, type IconName } from '../../assets/images';
import { Fab } from '../../components/Fab';
import { Icon } from '../../components/Icon';
import { LoadingView } from '../../components/LoadingView';
import { RoundButton } from '../../components/RoundButton';
import { StatusBarStrip } from '../../components/StatusBarStrip';
import { StatusBanner } from '../../components/StatusBanner';
import { TripCard } from '../../components/TripCard';
import { todayInVietnam } from '../../lib/dates';
import { tripKind } from '../../lib/packing';
import { FEATURED_DESTINATIONS } from '../../lib/presets';
import { sortByPhase } from '../../lib/tripPhase';
import type { TripScreenProps } from '../../navigation/types';
import { colors, eyebrow, fontSize, radius, shadow, spacing } from '../../theme';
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
            <Cover source={images.coverHero} style={[styles.hero, { paddingTop: insets.top + spacing.sm }]}>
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
            </Cover>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Lên kế hoạch chuyến mới: điểm đến, ngày đi, số người"
              onPress={() => create()}
              style={({ pressed }) => [styles.planner, pressed && styles.pressed]}>
              <PlannerItem icon="pin" label="Điểm đến" />
              <View style={styles.plannerDivider} />
              <PlannerItem icon="calendar" label="Ngày đi" />
              <View style={styles.plannerDivider} />
              <PlannerItem icon="users" label="Số người" />
              <View style={styles.plannerGo}>
                <Icon name="forward" color={colors.onPrimary} size={22} />
              </View>
            </Pressable>

            <View style={styles.sectionHead}>
              <Text style={eyebrow}>Gợi ý điểm đến</Text>
              <Text style={styles.sectionTitle}>Cảm hứng cho chuyến tới</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.destinations}>
              {FEATURED_DESTINATIONS.map(d => (
                <Pressable
                  key={d.name}
                  accessibilityRole="button"
                  accessibilityLabel={`Tạo chuyến đi ${d.name}`}
                  onPress={() => create(d.name)}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <Cover source={covers[tripKind(d.name)]} style={styles.destination}>
                    <Text style={styles.destinationName}>{d.name}</Text>
                    <Text style={styles.destinationText} numberOfLines={2}>{d.blurb}</Text>
                  </Cover>
                </Pressable>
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

function PlannerItem({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View style={styles.plannerItem}>
      <Icon name={icon} />
      <Text style={styles.plannerText} numberOfLines={1}>{label}</Text>
    </View>
  );
}

const PLANNER_HEIGHT = 76;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: spacing.md },
  pressed: { opacity: 0.9 },
  hero: {
    minHeight: 320,
    paddingHorizontal: spacing.lg,
    paddingBottom: PLANNER_HEIGHT / 2 + spacing.lg,
    justifyContent: 'space-between',
    backgroundColor: colors.navy,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  heroTop: { alignItems: 'flex-end' },
  hello: { fontSize: fontSize.body, fontWeight: '600', color: colors.onPrimary, marginBottom: spacing.xs },
  heroTitle: { fontSize: fontSize.display, lineHeight: 38, fontWeight: '800', color: colors.onPrimary },
  heroText: { fontSize: fontSize.small, color: colors.onNavyMuted, marginTop: spacing.sm },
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
  plannerText: { fontSize: fontSize.caption, fontWeight: '600', color: colors.text },
  plannerDivider: { width: 1, height: 32, backgroundColor: colors.border },
  plannerGo: {
    width: 52,
    height: 52,
    marginLeft: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHead: { paddingHorizontal: spacing.md, marginTop: spacing.lg, marginBottom: spacing.md, gap: 2 },
  sectionTitle: { fontSize: fontSize.title, fontWeight: '800', color: colors.text },
  destinations: { paddingHorizontal: spacing.md, gap: spacing.sm + 4, paddingBottom: spacing.md },
  destination: {
    width: 148,
    height: 184,
    padding: spacing.md,
    justifyContent: 'flex-end',
    borderRadius: radius.lg,
    backgroundColor: colors.navy,
  },
  destinationName: { fontSize: fontSize.subtitle, fontWeight: '800', color: colors.onPrimary },
  destinationText: { fontSize: fontSize.caption, color: colors.onNavyMuted, marginTop: 2 },
});
