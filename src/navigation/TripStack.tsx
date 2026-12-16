import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TripListScreen } from '../features/trips/TripListScreen';
import { TripFormScreen } from '../features/trips/TripFormScreen';
import { TripDetailScreen } from '../features/trips/TripDetailScreen';
import { ActivityFormScreen } from '../features/itinerary/ActivityFormScreen';
import { ExpenseFormScreen } from '../features/expenses/ExpenseFormScreen';
import type { TripStackParamList } from './types';
import { stackScreenOptions } from './options';

const Stack = createNativeStackNavigator<TripStackParamList>();

export function TripStack() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen name="TripList" component={TripListScreen} options={{ title: 'Chuyến đi của tôi' }} />
      <Stack.Screen
        name="TripForm"
        component={TripFormScreen}
        options={({ route }) => ({ title: route.params?.tripId ? 'Sửa chuyến' : 'Tạo chuyến' })}
      />
      <Stack.Screen name="TripDetail" component={TripDetailScreen} options={{ title: 'Chi tiết chuyến' }} />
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
    </Stack.Navigator>
  );
}
