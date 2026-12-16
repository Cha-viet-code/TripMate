import { isIsoDate, isTime, parseDisplayDate } from './dates';
import { parseIntegerInput } from './money';
import {
  EXPENSE_CATEGORIES,
  type ActivityInput,
  type ExpenseCategory,
  type ExpenseInput,
  type TripInput,
} from '../types/domain';

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export type Validated<T, K extends string> =
  | { ok: true; value: T }
  | { ok: false; errors: FieldErrors<K> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ---------- M01 / M02 ----------
export function validateLogin(email: string, password: string) {
  const errors: FieldErrors<'email' | 'password'> = {};
  if (!EMAIL.test(email.trim())) {
    errors.email = 'Nhập email hợp lệ';
  }
  if (password.length === 0) {
    errors.password = 'Nhập mật khẩu';
  }
  return errors;
}

export function validateRegister(email: string, password: string, confirm: string) {
  const errors: FieldErrors<'email' | 'password' | 'confirm'> = {};
  if (!EMAIL.test(email.trim())) {
    errors.email = 'Nhập email hợp lệ';
  }
  if (password.length < 6) {
    errors.password = 'Mật khẩu cần ít nhất 6 ký tự';
  }
  if (confirm !== password) {
    errors.confirm = 'Mật khẩu nhập lại không khớp';
  }
  return errors;
}

// ---------- M04 ----------
export interface TripFormValues {
  title: string;
  destination: string;
  startDate: string; // dd/MM/yyyy
  endDate: string; // dd/MM/yyyy
  travelerCount: string;
  budgetVnd: string;
}
type TripField = keyof TripFormValues;

export function validateTrip(v: TripFormValues): Validated<TripInput, TripField> {
  const errors: FieldErrors<TripField> = {};
  const title = v.title.trim();
  const destination = v.destination.trim();
  if (title.length < 1 || title.length > 100) {
    errors.title = title.length === 0 ? 'Nhập tên chuyến' : 'Nội dung quá dài';
  }
  if (destination.length < 1 || destination.length > 100) {
    errors.destination =
      destination.length === 0 ? 'Nhập điểm đến' : 'Nội dung quá dài';
  }
  const start = parseDisplayDate(v.startDate);
  const end = parseDisplayDate(v.endDate);
  if (!start) {
    errors.startDate = 'Nhập ngày dạng 10/10/2026';
  }
  if (!end) {
    errors.endDate = 'Nhập ngày dạng 10/10/2026';
  } else if (start && end < start) {
    errors.endDate = 'Ngày kết thúc phải sau hoặc cùng ngày bắt đầu';
  }
  const travelers = parseIntegerInput(v.travelerCount);
  if (travelers === null || travelers < 1) {
    errors.travelerCount = 'Số người tối thiểu là 1';
  }
  const budget = parseIntegerInput(v.budgetVnd);
  if (budget === null) {
    errors.budgetVnd = 'Ngân sách không âm';
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      title,
      destination,
      startDate: start as string,
      endDate: end as string,
      travelerCount: travelers as number,
      budgetVnd: budget as number,
    },
  };
}

// ---------- M07 ----------
export interface ActivityFormValues {
  date: string; // YYYY-MM-DD (chọn từ danh sách ngày của chuyến)
  startTime: string;
  title: string;
  locationText: string;
  note: string;
  isDone: boolean;
}
type ActivityField = Exclude<keyof ActivityFormValues, 'isDone'>;

export function validateActivity(
  v: ActivityFormValues,
  tripStart: string,
  tripEnd: string,
): Validated<ActivityInput, ActivityField> {
  const errors: FieldErrors<ActivityField> = {};
  if (!isIsoDate(v.date) || v.date < tripStart || v.date > tripEnd) {
    errors.date = 'Ngày nằm ngoài chuyến';
  }
  const time = v.startTime.trim();
  if (!isTime(time)) {
    errors.startTime = 'Nhập giờ dạng 08:30';
  }
  const title = v.title.trim();
  if (title.length === 0) {
    errors.title = 'Nhập tên hoạt động';
  } else if (title.length > 100) {
    errors.title = 'Nội dung quá dài';
  }
  const locationText = v.locationText.trim();
  if (locationText.length > 150) {
    errors.locationText = 'Nội dung quá dài';
  }
  const note = v.note.trim();
  if (note.length > 500) {
    errors.note = 'Nội dung quá dài';
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: { date: v.date, startTime: time, title, locationText, note, isDone: v.isDone },
  };
}

// ---------- M09 ----------
export interface ExpenseFormValues {
  title: string;
  amountVnd: string;
  category: ExpenseCategory | '';
  spentDate: string; // dd/MM/yyyy
}
type ExpenseField = keyof ExpenseFormValues;

export const MAX_EXPENSE_VND = 1_000_000_000;

export function validateExpense(
  v: ExpenseFormValues,
): Validated<ExpenseInput, ExpenseField> {
  const errors: FieldErrors<ExpenseField> = {};
  const title = v.title.trim();
  if (title.length === 0) {
    errors.title = 'Nhập tên khoản chi';
  } else if (title.length > 100) {
    errors.title = 'Nội dung quá dài';
  }
  const amount = parseIntegerInput(v.amountVnd);
  if (amount === null || amount <= 0) {
    errors.amountVnd = 'Số tiền phải lớn hơn 0';
  } else if (amount > MAX_EXPENSE_VND) {
    errors.amountVnd = 'Số tiền tối đa là 1.000.000.000 ₫';
  }
  if (v.category === '' || !EXPENSE_CATEGORIES.includes(v.category)) {
    errors.category = 'Chọn danh mục';
  }
  const spentDate = parseDisplayDate(v.spentDate);
  if (!spentDate) {
    errors.spentDate = 'Nhập ngày dạng 10/10/2026';
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      title,
      amountVnd: amount as number,
      category: v.category as ExpenseCategory,
      spentDate: spentDate as string,
    },
  };
}

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  an_uong: 'Ăn uống',
  di_chuyen: 'Di chuyển',
  luu_tru: 'Lưu trú',
  tham_quan: 'Tham quan',
  khac: 'Khác',
};
