import React, { useEffect, useMemo, useRef } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { covers } from '../../assets/images';
import { Cover } from '../../components/Cover';
import { Icon } from '../../components/Icon';
import { LoadingView } from '../../components/LoadingView';
import { RoundButton } from '../../components/RoundButton';
import { StatusBarStrip } from '../../components/StatusBarStrip';
import { StatusBanner } from '../../components/StatusBanner';
import { SyncBadge } from '../../components/SyncBadge';
import { formatDateRange } from '../../lib/format';
import { tripKind } from '../../lib/packing';
import type { TripScreenProps, TripTabParamList } from '../../navigation/types';
import { colors, fontSize, radius, shadow, spacing } from '../../theme';
import { useUid } from '../auth/AuthContext';
import { ScheduleScreen } from '../itinerary/ScheduleScreen';
import { ExpensesScreen } from '../expenses/ExpensesScreen';
import { PackingScreen } from '../packing/PackingScreen';
import { cancelTripReminders } from '../reminders/reminderService';
import { TripOverviewScreen } from './TripOverviewScreen';
import { TripDetailContext, type TripDetailValue } from './TripDetailContext';
import { useActivities, useExpenses, useTrip } from './hooks';

const Tab = createMaterialTopTabNavigator<TripTabParamList>();

/**
 * Màn chi tiết chuyến: ảnh bìa (tên, khoảng ngày, số người) + bốn tab
 * M05 Tổng quan · M06 Lịch trình · M08 Chi phí · Hành lý dùng chung tripId.
 */
export function TripDetailScreen({ navigation, route }: TripScreenProps<'TripDetail'>) {
  const { tripId } = route.params;
  const uid = useUid();
  const insets = useSafeAreaInsets();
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
      cancelTripReminders(tripId).catch(() => {}); // Có thể bị xóa từ máy khác.
      Alert.alert('Chuyến không còn khả dụng', 'Chuyến này đã bị xóa khỏi danh sách.');
      navigation.popToTop();
    }
  }, [unavailable, navigation, tripId]);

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
        <View style={[styles.pad, { paddingTop: insets.top + spacing.sm }]}>
          <RoundButton icon="back" label="Quay lại" onPress={() => navigation.goBack()} />
          <StatusBanner kind="error" message={trip.error.message} actionLabel="Thử lại" onAction={trip.retry} />
          <StatusBarStrip />
        </View>
      );
    }
    return (
      <View style={styles.flex}>
        <LoadingView />
        <StatusBarStrip />
      </View>
    );
  }

  const t = value.trip;
  return (
    <TripDetailContext.Provider value={value}>
      <Cover
        source={covers[tripKind(t.destination)]}
        style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <RoundButton icon="back" label="Quay lại" onPress={() => navigation.goBack()} />
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={2}>{t.title}</Text>
          <View style={styles.metaRow}>
            <Meta icon="pin" text={t.destination} />
            <Meta icon="calendar" text={formatDateRange(t.startDate, t.endDate)} />
            <Meta icon="users" text={`${t.travelerCount} người`} />
            {t.pending ? <SyncBadge /> : null}
          </View>
        </View>
      </Cover>
      <View style={styles.tabs}>
        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textMuted,
            tabBarIndicatorStyle: styles.tabIndicator,
            tabBarStyle: styles.tabBar,
            tabBarItemStyle: styles.tabItem,
            tabBarLabelStyle: styles.tabLabel,
            tabBarPressColor: 'transparent',
            sceneStyle: { backgroundColor: colors.background },
          }}>
          <Tab.Screen name="Overview" component={TripOverviewScreen} initialParams={{ tripId }} options={{ title: 'Tổng quan' }} />
          <Tab.Screen name="Schedule" component={ScheduleScreen} initialParams={{ tripId }} options={{ title: 'Lịch trình' }} />
          <Tab.Screen name="Expenses" component={ExpensesScreen} initialParams={{ tripId }} options={{ title: 'Chi phí' }} />
          <Tab.Screen name="Packing" component={PackingScreen} initialParams={{ tripId }} options={{ title: 'Hành lý' }} />
        </Tab.Navigator>
      </View>
    </TripDetailContext.Provider>
  );
}

function Meta({ icon, text }: { icon: 'pin' | 'calendar' | 'users'; text: string }) {
  return (
    <View style={styles.meta}>
      <Icon name={icon} size={16} color={colors.primaryContainer} />
      <Text style={styles.metaText} numberOfLines={1}>{text}</Text>
    </View>
  );
}

const TAB_HEIGHT = 52;

const styles = StyleSheet.create({
  pad: { flex: 1, padding: spacing.md, gap: spacing.md, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.navy,
    paddingHorizontal: spacing.md,
    paddingBottom: TAB_HEIGHT / 2 + spacing.md,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  headerText: { marginTop: spacing.xl + spacing.sm, gap: spacing.sm },
  title: { fontSize: fontSize.display - 4, fontWeight: '800', color: colors.onPrimary },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.md, rowGap: spacing.xs },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 1, maxWidth: '100%' },
  metaText: { fontSize: fontSize.caption, fontWeight: '600', color: colors.onPrimary, flexShrink: 1 },
  flex: { flex: 1 },
  // Khung bọc kéo lên đè mép ảnh bìa; đặt lề âm vào tabBar thì bị navigator cắt mất.
  tabs: { flex: 1, marginTop: -TAB_HEIGHT / 2 },
  tabBar: {
    height: TAB_HEIGHT,
    marginHorizontal: spacing.md,
    marginBottom: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    ...shadow.raised,
  },
  tabIndicator: { height: TAB_HEIGHT, borderRadius: radius.full, backgroundColor: colors.primaryContainer },
  tabItem: { minHeight: TAB_HEIGHT, height: TAB_HEIGHT, padding: 0 },
  tabLabel: { fontSize: fontSize.caption, fontWeight: '700', textTransform: 'none', margin: 0 },
});
