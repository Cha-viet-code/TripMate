import { EXPENSE_CATEGORIES, type Expense, type ExpenseCategory } from '../types/domain';

export interface CategoryTotal {
  category: ExpenseCategory;
  amount: number;
  /** Phần trăm trên tổng chi, làm tròn. */
  percent: number;
}

/** Tổng chi theo danh mục, nhiều nhất trước, bỏ danh mục bằng 0. */
export function spendingByCategory(expenses: ReadonlyArray<Pick<Expense, 'category' | 'amountVnd'>>): CategoryTotal[] {
  const sums = new Map<ExpenseCategory, number>();
  let total = 0;
  for (const e of expenses) {
    sums.set(e.category, (sums.get(e.category) ?? 0) + e.amountVnd);
    total += e.amountVnd;
  }
  return EXPENSE_CATEGORIES.filter(c => (sums.get(c) ?? 0) > 0)
    .map(c => {
      const amount = sums.get(c) as number;
      return { category: c, amount, percent: total > 0 ? Math.round((amount / total) * 100) : 0 };
    })
    .sort((a, b) => b.amount - a.amount);
}

export type BudgetLevel = 'none' | 'ok' | 'near' | 'over';

/** Ngưỡng cảnh báo "sắp vượt ngân sách". */
export const NEAR_BUDGET_RATIO = 0.8;

/** none: chưa đặt ngân sách (bằng 0) nên không có gì để vượt; near: đã chi từ 80%; over: vượt. */
export function budgetLevel(budgetVnd: number, spentVnd: number): BudgetLevel {
  if (budgetVnd <= 0) {
    return 'none';
  }
  if (spentVnd > budgetVnd) {
    return 'over';
  }
  return spentVnd >= budgetVnd * NEAR_BUDGET_RATIO ? 'near' : 'ok';
}
