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
  /** Tên các thành viên để chia tiền nhóm; rỗng nếu đi một mình hoặc chưa nhập. */
  members: string[];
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
  /** Thành viên đã trả; '' khi chưa ghi. */
  paidBy: string;
  /** Những người cùng chịu khoản này; rỗng = chia đều cho cả nhóm. */
  splitAmong: string[];
  pending: boolean;
}

export type PackingGroup = 'giay_to' | 'quan_ao' | 've_sinh' | 'dien_tu' | 'suc_khoe' | 'khac';

export const PACKING_GROUPS: readonly PackingGroup[] = [
  'giay_to',
  'quan_ao',
  've_sinh',
  'dien_tu',
  'suc_khoe',
  'khac',
];

export interface PackingItem {
  id: string;
  title: string;
  group: PackingGroup;
  isPacked: boolean;
  pending: boolean;
}

export type TripInput = Pick<
  Trip,
  'title' | 'destination' | 'startDate' | 'endDate' | 'travelerCount' | 'budgetVnd' | 'members'
>;
export type ActivityInput = Pick<
  Activity,
  'date' | 'startTime' | 'title' | 'locationText' | 'note' | 'isDone'
>;
export type ExpenseInput = Pick<
  Expense,
  'spentDate' | 'title' | 'category' | 'amountVnd' | 'paidBy' | 'splitAmong'
>;
export type PackingInput = Pick<PackingItem, 'title' | 'group' | 'isPacked'>;

export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string };
