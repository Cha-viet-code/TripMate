import {
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from '@react-native-firebase/firestore';
import type { DocumentData } from '@react-native-firebase/firestore';
import { expenseDoc, expensesCol, newId } from '../../lib/firebase';
import type { OnData, OnError } from '../../lib/firebase/listen';
import { int, str, strList } from '../../lib/firebase/snapshot';
import { runWrite } from '../../lib/firebase/write';
import { toFailure } from '../../lib/errors';
import {
  EXPENSE_CATEGORIES,
  type Expense,
  type ExpenseCategory,
  type ExpenseInput,
  type Result,
} from '../../types/domain';

function toCategory(v: unknown): ExpenseCategory {
  return EXPENSE_CATEGORIES.find(c => c === v) ?? 'khac';
}

function toExpense(id: string, d: DocumentData, pending: boolean): Expense {
  return {
    id,
    spentDate: str(d.spentDate),
    title: str(d.title),
    category: toCategory(d.category),
    amountVnd: int(d.amountVnd),
    paidBy: str(d.paidBy),
    splitAmong: strList(d.splitAmong),
    pending,
  };
}

/** Khoản chi của chuyến, mới nhất trước (sắp trong app). */
export function subscribeExpenses(
  uid: string,
  tripId: string,
  onData: OnData<Expense[]>,
  onError: OnError,
) {
  return onSnapshot(
    expensesCol(uid, tripId),
    { includeMetadataChanges: true },
    snap => {
      const list = snap.docs.map(s =>
        toExpense(s.id, s.data(), s.metadata.hasPendingWrites),
      );
      list.sort((a, b) =>
        a.spentDate === b.spentDate
          ? a.id.localeCompare(b.id)
          : b.spentDate.localeCompare(a.spentDate),
      );
      onData(list, { fromCache: snap.metadata.fromCache });
    },
    err => onError(toFailure(err)),
  );
}

export const newExpenseId = (uid: string, tripId: string) =>
  newId(uid, tripId, 'expenses');

export function createExpense(
  uid: string,
  tripId: string,
  id: string,
  input: ExpenseInput,
): Promise<Result<string>> {
  const write = setDoc(expenseDoc(uid, tripId, id), {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return runWrite(write, id);
}

export function updateExpense(
  uid: string,
  tripId: string,
  id: string,
  input: ExpenseInput,
): Promise<Result<string>> {
  const write = updateDoc(expenseDoc(uid, tripId, id), {
    ...input,
    updatedAt: serverTimestamp(),
  });
  return runWrite(write, id);
}

export function deleteExpense(uid: string, tripId: string, id: string): Promise<Result<string>> {
  return runWrite(deleteDoc(expenseDoc(uid, tripId, id)), id);
}
