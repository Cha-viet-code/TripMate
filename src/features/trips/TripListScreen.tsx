import React, { useLayoutEffect } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../components/EmptyState';
import { images } from '../../assets/images';
import { Fab } from '../../components/Fab';
import { LoadingView } from '../../components/LoadingView';
import { StatusBanner } from '../../components/StatusBanner';
import { TripCard } from '../../components/TripCard';
import type { TripScreenProps } from '../../navigation/types';
import { colors, fontSize, radius, spacing, touchTarget } from '../../theme';
import { useAuth, useUid } from '../auth/AuthContext';
import { signOut } from '../auth/authRepository';
import { useActiveTrips } from './hooks';
import { OFFLINE_NOTICE } from './offline';

/** M03 · Danh sách chuyến (chỉ chuyến status = active). */
export function TripListScreen({ navigation }: TripScreenProps<'TripList'>) {
  const uid = useUid();
  const { user } = useAuth();
  const { data: trips, loading, error, fromCache, retry } = useActiveTrips(uid);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: LogoutButton,
    });
  }, [navigation]);

  if (loading && !trips) {
    return <LoadingView message="Đang tải chuyến đi…" />;
  }

  const create = () => navigation.navigate('TripForm', {});
  const count = trips?.length ?? 0;

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.hello} numberOfLines={1}>
          Xin chào{user?.email ? `, ${user.email}` : ''}
        </Text>
        <Text style={styles.heroTitle}>
          {count > 0 ? `Bạn có ${count} chuyến đi` : 'Sẵn sàng cho chuyến đi mới?'}
        </Text>
      </View>
      <FlatList
        data={trips ?? []}
        keyExtractor={t => t.id}
        ListHeaderComponent={
          <>
            {error && !trips ? (
              <StatusBanner kind="error" message={error.message} actionLabel="Thử lại" onAction={retry} />
            ) : null}
            {fromCache ? <StatusBanner kind="warning" message={OFFLINE_NOTICE} /> : null}
            {count > 0 ? <Text style={styles.section}>Chuyến đi của tôi</Text> : null}
          </>
        }
        renderItem={({ item }) => (
          <TripCard trip={item} onPress={() => navigation.navigate('TripDetail', { tripId: item.id })} />
        )}
        ListEmptyComponent={
          error ? undefined : (
            <EmptyState
              image={images.emptyTrips}
              title="Chưa có chuyến đi nào"
              message="Tạo chuyến đầu tiên để lập lịch theo ngày và theo dõi chi phí."
              actionLabel="Tạo chuyến"
              onAction={create}
            />
          )
        }
        contentContainerStyle={styles.list}
      />
      {count > 0 ? <Fab label="Tạo chuyến" onPress={create} /> : null}
    </View>
  );
}

function LogoutButton() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Đăng xuất"
      onPress={() => {
        signOut();
      }}
      style={styles.logout}>
      <Text style={styles.logoutText}>Đăng xuất</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hero: {
    backgroundColor: colors.navy,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    gap: spacing.xs,
  },
  hello: { fontSize: fontSize.small, color: colors.onNavyMuted },
  heroTitle: { fontSize: fontSize.title, fontWeight: '700', color: colors.onPrimary },
  section: {
    fontSize: fontSize.small,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  list: { flexGrow: 1, padding: spacing.md, paddingBottom: 112 },
  logout: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.sm },
  logoutText: { color: colors.primaryContainer, fontSize: fontSize.small, fontWeight: '700' },
});
