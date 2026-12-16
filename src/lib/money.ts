import type { Expense } from '../types/domain';

/** U04: tổng chi bằng tổng amountVnd. */
export function totalSpent(expenses: ReadonlyArray<Pick<Expense, 'amountVnd'>>): number {
  return expenses.reduce((sum, e) => sum + e.amountVnd, 0);
}

/** U04: số dư = ngân sách − tổng chi (có thể âm khi vượt ngân sách). */
export function balance(
  budgetVnd: number,
  expenses: ReadonlyArray<Pick<Expense, 'amountVnd'>>,
): number {
  return budgetVnd - totalSpent(expenses);
}

/**
 * Đọc ô nhập tiền/số: chỉ nhận chữ số (bỏ dấu chấm phân cách người dùng gõ).
 * Trả null khi trống hoặc có ký tự khác chữ số.
 */
export function parseIntegerInput(raw: string): number | null {
  const cleaned = raw.replace(/[.\s]/g, '');
  if (!/^\d+$/.test(cleaned)) {
    return null;
  }
  const n = Number(cleaned);
  return Number.isSafeInteger(n) ? n : null;
}
