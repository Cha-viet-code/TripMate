import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TripListScreen } from '../features/trips/TripListScreen';
import { TripFormScreen } from '../features/trips/TripFormScreen';
import { TripDetailScreen } from '../features/trips/TripDetailScreen';
import { ActivityFormScreen } from '../features/itinerary/ActivityFormScreen';
import { ExpenseFormScreen } from '../features/expenses/ExpenseFormScreen';
import { SettlementScreen } from '../features/expenses/SettlementScreen';
import { PlaceSuggestionsScreen } from '../features/ai/PlaceSuggestionsScreen';
import type { TripStackParamList } from './types';
import { stackScreenOptions } from './options';

const Stack = createNativeStackNavigator<TripStackParamList>();

/** Màn có ảnh bìa tràn lên thanh trạng thái, tự vẽ phần đầu trang. */
const coverScreen = { headerShown: false, statusBarStyle: 'light' } as const;

export function TripStack() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen name="TripList" component={TripListScreen} options={{ title: 'Chuyến đi của tôi', ...coverScreen }} />
      <Stack.Screen
        name="TripForm"
        component={TripFormScreen}
        options={({ route }) => ({ title: route.params?.tripId ? 'Sửa chuyến' : 'Tạo chuyến' })}
      />
      <Stack.Screen name="TripDetail" component={TripDetailScreen} options={{ title: 'Chi tiết chuyến', ...coverScreen }} />
      <Stack.Screen
        name="ActivityForm"
        component={ActivityFormScreen}
        options={({ route }) => ({ title: route.params.activityId ? 'Sửa hoạt động' : 'Thêm hoạt động' })}
      />
      <Stack.Screen
        name="ExpenseForm"
        component={ExpenseFormScreen}
        options={({ route }) => ({ title: route.params.expenseId ? 'Sửa khoản chi' : 'Thêm khoản chi' })}
      />
      <Stack.Screen name="PlaceSuggestions" component={PlaceSuggestionsScreen} options={{ title: 'AI gợi ý địa điểm' }} />
      <Stack.Screen name="Settlement" component={SettlementScreen} options={{ title: 'Chia tiền nhóm' }} />
    </Stack.Navigator>
  );
}
