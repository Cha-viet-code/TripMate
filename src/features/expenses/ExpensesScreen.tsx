import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { LoadingView } from '../../components/LoadingView';
import { StatusBanner } from '../../components/StatusBanner';
import { SyncBadge } from '../../components/SyncBadge';
import { formatDate, formatVnd } from '../../lib/format';
import { balance, totalSpent } from '../../lib/money';
import { CATEGORY_LABELS } from '../../lib/validation';
import type { TripTabScreenProps } from '../../navigation/types';
import type { Expense } from '../../types/domain';
import { colors, fontSize, spacing, touchTarget } from '../../theme';
import { useTripDetail } from '../trips/TripDetailContext';
import { OFFLINE_NOTICE } from '../trips/offline';

/** M08 · Chi phí: ngân sách, tổng chi, số dư (hoặc số tiền vượt), danh sách khoản chi. */
export function ExpensesScreen({ navigation }: TripTabScreenProps<'Expenses'>) {
  const { trip, expenses, expensesError, fromCache } = useTripDetail();

  if (!expenses) {
    return expensesError ? (
      <View style={styles.container}>
        <StatusBanner kind="error" message={expensesError.message} />
      </View>
    ) : (
      <LoadingView message="Đang tải chi phí…" />
    );
  }

  const spent = totalSpent(expenses);
  const left = balance(trip.budgetVnd, expenses);
  const over = left < 0;
  const open = (expenseId?: string) => navigation.navigate('ExpenseForm', { tripId: trip.id, expenseId });

  return (
    <View style={styles.container}>
      {fromCache ? <StatusBanner kind="warning" message={OFFLINE_NOTICE} /> : null}
      <View style={styles.summary} accessibilityLiveRegion="polite">
        <SummaryRow label="Ngân sách" value={formatVnd(trip.budgetVnd)} />
        <SummaryRow label="Đã chi" value={formatVnd(spent)} />
        {over ? (
          <SummaryRow label="Vượt ngân sách" value={formatVnd(-left)} danger />
        ) : (
          <SummaryRow label="Còn lại" value={formatVnd(left)} strong />
        )}
      </View>
      <FlatList
        data={expenses}
        keyExtractor={e => e.id}
        renderItem={({ item }) => <ExpenseRow expense={item} onPress={() => open(item.id)} />}
        ListEmptyComponent={
          <EmptyState message="Chưa có khoản chi nào." actionLabel="Thêm khoản chi" onAction={() => open()} />
        }
        contentContainerStyle={styles.list}
      />
      {expenses.length > 0 ? <Button label="Thêm khoản chi" onPress={() => open()} /> : null}
    </View>
  );
}

function SummaryRow({ label, value, danger, strong }: { label: string; value: string; danger?: boolean; strong?: boolean }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, danger && styles.danger]}>{label}</Text>
      <Text style={[styles.summaryValue, (danger || strong) && styles.bold, danger && styles.danger]}>{value}</Text>
    </View>
  );
}

function ExpenseRow({ expense, onPress }: { expense: Expense; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Sửa khoản chi ${expense.title}`} onPress={onPress} style={styles.row}>
      <View style={styles.rowMain}>
        <Text style={styles.title}>{expense.title}</Text>
        <Text style={styles.meta}>
          {CATEGORY_LABELS[expense.category]} · {formatDate(expense.spentDate)}
        </Text>
      </View>
      <View style={styles.rowEnd}>
        <Text style={styles.amount}>{formatVnd(expense.amountVnd)}</Text>
        {expense.pending ? <SyncBadge /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.md, gap: spacing.sm, backgroundColor: colors.background },
  summary: { backgroundColor: colors.surface, borderRadius: spacing.sm, padding: spacing.md, gap: spacing.xs },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontSize: fontSize.body, color: colors.text },
  summaryValue: { fontSize: fontSize.body, color: colors.text },
  bold: { fontWeight: '700' },
  danger: { color: colors.danger },
  list: { flexGrow: 1 },
  row: { flexDirection: 'row', minHeight: touchTarget, padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border, gap: spacing.sm },
  rowMain: { flex: 1, gap: 2 },
  rowEnd: { alignItems: 'flex-end', gap: spacing.xs },
  title: { fontSize: fontSize.body, color: colors.text },
  meta: { fontSize: fontSize.caption, color: colors.textMuted },
  amount: { fontSize: fontSize.body, color: colors.text, fontWeight: '600' },
});
