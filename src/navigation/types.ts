import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { MaterialTopTabScreenProps } from '@react-navigation/material-top-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined; // M01
  Register: undefined; // M02
};

export type TripTabParamList = {
  Overview: { tripId: string }; // M05
  Schedule: { tripId: string; date?: string }; // M06
  Expenses: { tripId: string }; // M08
};

export type TripStackParamList = {
  TripList: undefined; // M03
  TripForm: { tripId?: string }; // M04 (tạo/sửa)
  /**
   * Chứa ba tab. `screen`/`params` chỉ dùng khi quay về một tab cụ thể
   * (ví dụ M07 lưu xong → M06 tại ngày đã chọn).
   */
  TripDetail: {
    tripId: string;
    screen?: 'Schedule';
    params?: TripTabParamList['Schedule'];
  };
  ActivityForm: { tripId: string; activityId?: string; date: string }; // M07
  ExpenseForm: { tripId: string; expenseId?: string }; // M09
};

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type TripScreenProps<T extends keyof TripStackParamList> =
  NativeStackScreenProps<TripStackParamList, T>;

export type TripTabScreenProps<T extends keyof TripTabParamList> = CompositeScreenProps<
  MaterialTopTabScreenProps<TripTabParamList, T>,
  NativeStackScreenProps<TripStackParamList>
>;
