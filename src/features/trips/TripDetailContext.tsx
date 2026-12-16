import { createContext, useContext } from 'react';
import type { Activity, Expense, Trip } from '../../types/domain';
import type { Failure } from '../../lib/firebase/listen';

export interface TripDetailValue {
  trip: Trip;
  activities: Activity[] | undefined;
  activitiesError: Failure | null;
  expenses: Expense[] | undefined;
  expensesError: Failure | null;
  fromCache: boolean;
  /** Gọi trước khi chủ động rời màn hình (ví dụ sau khi lưu trữ chuyến). */
  markLeaving: () => void;
}

export const TripDetailContext = createContext<TripDetailValue | null>(null);

export function useTripDetail(): TripDetailValue {
  const v = useContext(TripDetailContext);
  if (!v) {
    throw new Error('useTripDetail() phải nằm trong TripDetailScreen');
  }
  return v;
}
