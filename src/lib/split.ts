import type { Expense } from '../types/domain';

export interface MemberBalance {
  name: string;
  /** Tổng đã trả. */
  paid: number;
  /** Phần phải chịu. */
  share: number;
  /** paid − share: dương = được nhận lại, âm = còn nợ. */
  net: number;
}

export interface Transfer {
  from: string;
  to: string;
  amount: number;
}

export interface Settlement {
  balances: MemberBalance[];
  /** Ít lượt chuyển tiền nhất có thể (gần tối ưu) để cả nhóm về 0. */
  transfers: Transfer[];
  /** Tổng các khoản chưa ghi người trả (không tính vào chia tiền). */
  unassignedVnd: number;
  unassignedCount: number;
}

type SplitExpense = Pick<Expense, 'amountVnd' | 'paidBy' | 'splitAmong'>;

/**
 * Chia đều từng khoản cho những người cùng chịu (mặc định cả nhóm).
 * Tiền VND là số nguyên: phần lẻ được cộng 1 ₫ lần lượt cho người đầu danh sách,
 * nên tổng phần chịu luôn bằng đúng số tiền.
 */
export function settle(members: ReadonlyArray<string>, expenses: ReadonlyArray<SplitExpense>): Settlement {
  const index = new Map(members.map((m, i) => [m, i]));
  const paid = members.map(() => 0);
  const share = members.map(() => 0);
  let unassignedVnd = 0;
  let unassignedCount = 0;

  for (const e of expenses) {
    const payer = index.get(e.paidBy);
    const among = e.splitAmong.filter(n => index.has(n));
    const people = among.length > 0 ? among : [...members];
    if (payer === undefined || people.length === 0) {
      unassignedVnd += e.amountVnd;
      unassignedCount += 1;
      continue;
    }
    paid[payer] += e.amountVnd;
    const base = Math.floor(e.amountVnd / people.length);
    let rest = e.amountVnd - base * people.length;
    for (const name of people) {
      const i = index.get(name) as number;
      share[i] += base + (rest > 0 ? 1 : 0);
      rest -= rest > 0 ? 1 : 0;
    }
  }

  const balances = members.map((name, i) => ({ name, paid: paid[i], share: share[i], net: paid[i] - share[i] }));
  return { balances, transfers: minimizeTransfers(balances), unassignedVnd, unassignedCount };
}

/** Ghép người nợ nhiều nhất với người được nhận nhiều nhất cho đến khi hết. */
export function minimizeTransfers(balances: ReadonlyArray<Pick<MemberBalance, 'name' | 'net'>>): Transfer[] {
  const debtors = balances.filter(b => b.net < 0).map(b => ({ name: b.name, left: -b.net }));
  const creditors = balances.filter(b => b.net > 0).map(b => ({ name: b.name, left: b.net }));
  const byLeft = (a: { left: number; name: string }, b: { left: number; name: string }) =>
    b.left - a.left || a.name.localeCompare(b.name);
  const out: Transfer[] = [];
  while (debtors.length > 0 && creditors.length > 0) {
    debtors.sort(byLeft);
    creditors.sort(byLeft);
    const d = debtors[0];
    const c = creditors[0];
    const amount = Math.min(d.left, c.left);
    out.push({ from: d.name, to: c.name, amount });
    d.left -= amount;
    c.left -= amount;
    if (d.left === 0) {
      debtors.shift();
    }
    if (c.left === 0) {
      creditors.shift();
    }
  }
  return out;
}
