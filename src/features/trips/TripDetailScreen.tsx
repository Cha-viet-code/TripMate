import React, { useEffect, useMemo, useRef } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { LoadingView } from '../../components/LoadingView';
import { StatusBanner } from '../../components/StatusBanner';
import { formatDateRange } from '../../lib/format';
import type { TripScreenProps, TripTabParamList } from '../../navigation/types';
import { colors, fontSize, spacing } from '../../theme';
import { useUid } from '../auth/AuthContext';
import { ScheduleScreen } from '../itinerary/ScheduleScreen';
import { ExpensesScreen } from '../expenses/ExpensesScreen';
import { TripOverviewScreen } from './TripOverviewScreen';
import { TripDetailContext, type TripDetailValue } from './TripDetailContext';
import { useActivities, useExpenses, useTrip } from './hooks';

const Tab = createMaterialTopTabNavigator<TripTabParamList>();

/**
 * Màn chi tiết chuyến: thanh đầu (tên, khoảng ngày, số người) + ba tab
 * M05 Tổng quan · M06 Lịch trình · M08 Chi phí dùng chung tripId.
 */
export function TripDetailScreen({ navigation, route }: TripScreenProps<'TripDetail'>) {
  const { tripId } = route.params;
  const uid = useUid();
  const trip = useTrip(uid, tripId);
  const activities = useActivities(uid, tripId);
  const expenses = useExpenses(uid, tripId);
  const leaving = useRef(false);

  // Chuyến vừa bị lưu trữ (Rules từ chối đọc) hoặc không còn: quay về danh sách.
  const unavailable =
    !trip.loading && (trip.data === null || trip.error?.code === 'firestore/permission-denied');
  useEffect(() => {
    if (unavailable && !leaving.current) {
      leaving.current = true;
      Alert.alert('Chuyến không còn khả dụng', 'Chuyến này đã bị xóa khỏi danh sách.');
      navigation.popToTop();
    }
  }, [unavailable, navigation]);

  const value = useMemo<TripDetailValue | null>(
    () =>
      trip.data
        ? {
            trip: trip.data,
            activities: activities.data,
            activitiesError: activities.error,
            expenses: expenses.data,
            expensesError: expenses.error,
            fromCache: trip.fromCache || activities.fromCache || expenses.fromCache,
            markLeaving: () => {
              leaving.current = true;
            },
          }
        : null,
    [trip.data, trip.fromCache, activities.data, activities.error, activities.fromCache, expenses.data, expenses.error, expenses.fromCache],
  );

  if (!value) {
    if (trip.error && !unavailable) {
      return (
        <View style={styles.pad}>
          <StatusBanner kind="error" message={trip.error.message} actionLabel="Thử lại" onAction={trip.retry} />
        </View>
      );
    }
    return <LoadingView />;
  }

  const t = value.trip;
  return (
    <TripDetailContext.Provider value={value}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={2}>{t.title}</Text>
        <Text style={styles.meta}>
          {formatDateRange(t.startDate, t.endDate)} · {t.travelerCount} người
        </Text>
      </View>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarIndicatorStyle: { backgroundColor: colors.primary },
          tabBarLabelStyle: { fontSize: fontSize.caption, fontWeight: '700', textTransform: 'none' },
        }}>
        <Tab.Screen name="Overview" component={TripOverviewScreen} initialParams={{ tripId }} options={{ title: 'Tổng quan' }} />
        <Tab.Screen name="Schedule" component={ScheduleScreen} initialParams={{ tripId }} options={{ title: 'Lịch trình' }} />
        <Tab.Screen name="Expenses" component={ExpensesScreen} initialParams={{ tripId }} options={{ title: 'Chi phí' }} />
      </Tab.Navigator>
    </TripDetailContext.Provider>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.md },
  header: { backgroundColor: colors.surface, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, gap: spacing.xs },
  title: { fontSize: fontSize.title, fontWeight: '700', color: colors.text },
  meta: { fontSize: fontSize.body, color: colors.text },
});
