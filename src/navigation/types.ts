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
  Packing: { tripId: string }; // Checklist đồ cần mang
};

export type TripStackParamList = {
  TripList: undefined; // M03
  /** M04 (tạo/sửa). `destination` điền sẵn khi chọn từ thẻ gợi ý điểm đến. */
  TripForm: { tripId?: string; destination?: string };
  /**
   * Chứa ba tab. `screen`/`params` chỉ dùng khi quay về một tab cụ thể
   * (ví dụ M07 lưu xong → M06 tại ngày đã chọn).
   */
  TripDetail: {
    tripId: string;
    screen?: 'Schedule';
    params?: TripTabParamList['Schedule'];
  };
  ActivityForm: {
    tripId: string;
    activityId?: string;
    date: string;
    /** Điền sẵn khi thêm từ gợi ý AI. */
    prefill?: { title: string; locationText: string; startTime: string; note: string };
  }; // M07
  PlaceSuggestions: { tripId: string; date?: string }; // AI gợi ý địa điểm
  ExpenseForm: { tripId: string; expenseId?: string }; // M09
  Settlement: { tripId: string }; // Chia tiền nhóm
};

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type TripScreenProps<T extends keyof TripStackParamList> =
  NativeStackScreenProps<TripStackParamList, T>;

export type TripTabScreenProps<T extends keyof TripTabParamList> = CompositeScreenProps<
  MaterialTopTabScreenProps<TripTabParamList, T>,
  NativeStackScreenProps<TripStackParamList>
>;
