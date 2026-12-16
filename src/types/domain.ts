export type TripStatus = 'active' | 'archived';

export type ExpenseCategory =
  | 'an_uong'
  | 'di_chuyen'
  | 'luu_tru'
  | 'tham_quan'
  | 'khac';

export const EXPENSE_CATEGORIES: readonly ExpenseCategory[] = [
  'an_uong',
  'di_chuyen',
  'luu_tru',
  'tham_quan',
  'khac',
];

export interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  travelerCount: number;
  budgetVnd: number; // số nguyên VND
  status: TripStatus;
  pending: boolean;
}

export interface Activity {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  title: string;
  locationText: string;
  note: string;
  isDone: boolean;
  pending: boolean;
}

export interface Expense {
  id: string;
  spentDate: string; // YYYY-MM-DD
  title: string;
  category: ExpenseCategory;
  amountVnd: number; // số nguyên VND > 0
  pending: boolean;
}

export type TripInput = Pick<
  Trip,
  'title' | 'destination' | 'startDate' | 'endDate' | 'travelerCount' | 'budgetVnd'
>;
export type ActivityInput = Pick<
  Activity,
  'date' | 'startTime' | 'title' | 'locationText' | 'note' | 'isDone'
>;
export type ExpenseInput = Pick<
  Expense,
  'spentDate' | 'title' | 'category' | 'amountVnd'
>;

export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string };
