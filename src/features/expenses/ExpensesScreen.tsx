import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../components/EmptyState';
import { images, type IconName } from '../../assets/images';
import { Fab } from '../../components/Fab';
import { Icon } from '../../components/Icon';
import { useBottomInset } from '../../components/useBottomInset';
import { LoadingView } from '../../components/LoadingView';
import { StatusBanner } from '../../components/StatusBanner';
import { SyncBadge } from '../../components/SyncBadge';
import { weekdayShort } from '../../lib/dates';
import { formatDate, formatVnd } from '../../lib/format';
import { CATEGORY_LABELS } from '../../lib/validation';
import type { TripTabScreenProps } from '../../navigation/types';
import type { Expense, ExpenseCategory } from '../../types/domain';
import { colors, eyebrow, fontSize, radius, shadow, spacing } from '../../theme';
import { BudgetSummary } from './BudgetSummary';
import { CategoryChart } from './CategoryChart';
import { Button } from '../../components/Button';
import { useTripDetail } from '../trips/TripDetailContext';
import { OFFLINE_NOTICE } from '../trips/offline';

/** M08 · Chi phí: ngân sách, tổng chi, số dư (hoặc số tiền vượt), danh sách khoản chi. */
export function ExpensesScreen({ navigation }: TripTabScreenProps<'Expenses'>) {
  const bottom = useBottomInset();
  const { trip, expenses, expensesError, fromCache } = useTripDetail();

  if (!expenses) {
    return expensesError ? (
      <View style={[styles.container, styles.pad]}>
        <StatusBanner kind="error" message={expensesError.message} />
      </View>
    ) : (
      <LoadingView message="Đang tải chi phí…" />
    );
  }

  const rows = buildRows(expenses);
  const open = (expenseId?: string) => navigation.navigate('ExpenseForm', { tripId: trip.id, expenseId });

  return (
    <View style={styles.container}>
      <FlatList
        data={rows}
        keyExtractor={r => r.key}
        ListHeaderComponent={
          <View style={styles.header}>
            {fromCache ? <StatusBanner kind="warning" message={OFFLINE_NOTICE} /> : null}
            <BudgetSummary budgetVnd={trip.budgetVnd} expenses={expenses} />
            {expenses.length > 0 ? (
              <View style={styles.split}>
                <Button
                  label={trip.members.length >= 2 ? `Chia tiền nhóm (${trip.members.length} người)` : 'Chia tiền nhóm'}
                  icon="users"
                  variant="secondary"
                  onPress={() => navigation.navigate('Settlement', { tripId: trip.id })}
                />
              </View>
            ) : null}
            <View style={styles.gap} />
            <CategoryChart expenses={expenses} />
            {expenses.length > 0 ? <Text style={styles.section}>Các khoản chi</Text> : null}
          </View>
        }
        renderItem={({ item }) =>
          item.type === 'day' ? (
            <View style={styles.dayRow}>
              <Text style={styles.dayLabel}>
                {weekdayShort(item.date)} {formatDate(item.date)}
                {item.date < trip.startDate ? ' · Chuẩn bị trước' : ''}
              </Text>
              <Text style={styles.dayTotal}>{formatVnd(item.total)}</Text>
            </View>
          ) : (
            <ExpenseRow expense={item.expense} onPress={() => open(item.expense.id)} />
          )
        }
        ListEmptyComponent={
          <EmptyState
            image={images.emptyExpenses}
            title="Chưa có khoản chi nào"
            message="Ghi lại khoản chi để theo dõi số tiền còn lại."
            actionLabel="Thêm khoản chi"
            onAction={() => open()}
          />
        }
        contentContainerStyle={[styles.list, { paddingBottom: 96 + bottom }]}
      />
      {expenses.length > 0 ? <Fab label="Thêm khoản chi" onPress={() => open()} /> : null}
    </View>
  );
}

type Row =
  | { type: 'day'; key: string; date: string; total: number }
  | { type: 'expense'; key: string; expense: Expense };

/** Gom theo ngày chi (danh sách đã sắp mới nhất trước), chèn dòng tiêu đề ngày kèm tổng. */
function buildRows(expenses: Expense[]): Row[] {
  const rows: Row[] = [];
  let i = 0;
  while (i < expenses.length) {
    const date = expenses[i].spentDate;
    let j = i;
    let total = 0;
    while (j < expenses.length && expenses[j].spentDate === date) {
      total += expenses[j].amountVnd;
      j++;
    }
    rows.push({ type: 'day', key: `day-${date}`, date, total });
    for (let k = i; k < j; k++) {
      rows.push({ type: 'expense', key: expenses[k].id, expense: expenses[k] });
    }
    i = j;
  }
  return rows;
}

const CATEGORY_ICON: Record<ExpenseCategory, IconName> = {
  an_uong: 'food',
  di_chuyen: 'car',
  luu_tru: 'bed',
  tham_quan: 'camera',
  khac: 'tag',
};

function ExpenseRow({ expense, onPress }: { expense: Expense; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Sửa khoản chi ${expense.title}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.icon}>
        <Icon name={CATEGORY_ICON[expense.category]} size={22} />
      </View>
      <View style={styles.rowMain}>
        <Text style={styles.title} numberOfLines={1}>{expense.title}</Text>
        <Text style={styles.meta}>
          {CATEGORY_LABELS[expense.category]}
          {expense.paidBy ? ` · ${expense.paidBy} trả` : ''}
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
  container: { flex: 1, backgroundColor: colors.background },
  pad: { padding: spacing.md },
  list: { flexGrow: 1, padding: spacing.md },
  header: { marginBottom: spacing.sm },
  gap: { height: spacing.md },
  split: { marginTop: spacing.md },
  section: { ...eyebrow, marginTop: spacing.lg },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm, marginBottom: spacing.sm },
  dayLabel: { fontSize: fontSize.small, fontWeight: '700', color: colors.text },
  dayTotal: { fontSize: fontSize.small, color: colors.textMuted, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    gap: spacing.md,
    ...shadow.card,
  },
  pressed: { opacity: 0.88 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowMain: { flex: 1, gap: 2 },
  rowEnd: { alignItems: 'flex-end', gap: spacing.xs },
  title: { fontSize: fontSize.body, color: colors.text, fontWeight: '600' },
  meta: { fontSize: fontSize.caption, color: colors.textMuted },
  amount: { fontSize: fontSize.body, color: colors.navy, fontWeight: '800' },
});
