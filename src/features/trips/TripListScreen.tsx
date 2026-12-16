import React, { useLayoutEffect } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { LoadingView } from '../../components/LoadingView';
import { StatusBanner } from '../../components/StatusBanner';
import { TripCard } from '../../components/TripCard';
import type { TripScreenProps } from '../../navigation/types';
import { colors, fontSize, spacing, touchTarget } from '../../theme';
import { useUid } from '../auth/AuthContext';
import { signOut } from '../auth/authRepository';
import { useActiveTrips } from './hooks';
import { OFFLINE_NOTICE } from './offline';

/** M03 · Danh sách chuyến (chỉ chuyến status = active). */
export function TripListScreen({ navigation }: TripScreenProps<'TripList'>) {
  const uid = useUid();
  const { data: trips, loading, error, fromCache, retry } = useActiveTrips(uid);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: LogoutButton,
    });
  }, [navigation]);

  if (loading && !trips) {
    return <LoadingView message="Đang tải chuyến đi…" />;
  }

  return (
    <View style={styles.container}>
      {error && !trips ? (
        <StatusBanner kind="error" message={error.message} actionLabel="Thử lại" onAction={retry} />
      ) : null}
      {fromCache ? <StatusBanner kind="warning" message={OFFLINE_NOTICE} /> : null}
      <FlatList
        data={trips ?? []}
        keyExtractor={t => t.id}
        renderItem={({ item }) => (
          <TripCard trip={item} onPress={() => navigation.navigate('TripDetail', { tripId: item.id })} />
        )}
        ListEmptyComponent={
          error ? undefined : (
            <EmptyState
              message="Bạn chưa có chuyến nào. Tạo chuyến đầu tiên để bắt đầu lập lịch."
              actionLabel="Tạo chuyến"
              onAction={() => navigation.navigate('TripForm', {})}
            />
          )
        }
        contentContainerStyle={styles.list}
      />
      {trips && trips.length > 0 ? (
        <View style={styles.footer}>
          <Button label="Tạo chuyến" onPress={() => navigation.navigate('TripForm', {})} />
        </View>
      ) : null}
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
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  list: { flexGrow: 1 },
  footer: { paddingTop: spacing.sm },
  logout: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.sm },
  logoutText: { color: colors.onPrimary, fontSize: fontSize.body, fontWeight: '600' },
});
