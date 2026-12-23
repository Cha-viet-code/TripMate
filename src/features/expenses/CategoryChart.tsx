import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../components/Card';
import { formatVnd } from '../../lib/format';
import { spendingByCategory } from '../../lib/spending';
import { CATEGORY_LABELS } from '../../lib/validation';
import type { Expense, ExpenseCategory } from '../../types/domain';
import { colors, fontSize, radius, spacing } from '../../theme';

/** Màu cố định theo danh mục, lấy từ bảng màu của app. */
export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  an_uong: colors.primary,
  luu_tru: colors.navy,
  di_chuyen: colors.accent,
  tham_quan: colors.primaryContainer,
  khac: colors.textMuted,
};

interface Props {
  expenses: ReadonlyArray<Pick<Expense, 'category' | 'amountVnd'>>;
}

/** Biểu đồ thanh ngang: mỗi danh mục một thanh, có số tiền và phần trăm bằng chữ. */
export function CategoryChart({ expenses }: Props) {
  const rows = spendingByCategory(expenses);
  if (rows.length === 0) {
    return null;
  }
  const max = rows[0].amount;
  return (
    <Card icon="tag" title="Chi tiêu theo danh mục">
      {/* Thanh tổng hợp chia tỉ lệ */}
      <View style={styles.stack} accessible accessibilityLabel={rows.map(r => `${CATEGORY_LABELS[r.category]} ${r.percent}%`).join(', ')}>
        {rows.map(r => (
          <View key={r.category} style={{ flex: r.amount, backgroundColor: CATEGORY_COLORS[r.category] }} />
        ))}
      </View>
      {rows.map(r => (
        <View key={r.category} style={styles.row}>
          <View style={styles.rowHead}>
            <View style={[styles.dot, { backgroundColor: CATEGORY_COLORS[r.category] }]} />
            <Text style={styles.name}>{CATEGORY_LABELS[r.category]}</Text>
            <Text style={styles.value}>
              {formatVnd(r.amount)} · {r.percent}%
            </Text>
          </View>
          <View style={styles.track}>
            <View
              style={[styles.bar, { width: `${Math.max(2, Math.round((r.amount / max) * 100))}%`, backgroundColor: CATEGORY_COLORS[r.category] }]}
            />
          </View>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'row', height: 14, borderRadius: radius.full, overflow: 'hidden', gap: 2, marginBottom: spacing.xs },
  row: { gap: spacing.xs },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  name: { flex: 1, fontSize: fontSize.small, color: colors.text, fontWeight: '600' },
  value: { fontSize: fontSize.small, color: colors.textMuted, fontWeight: '600' },
  track: { height: 8, borderRadius: radius.full, backgroundColor: colors.primarySoft, overflow: 'hidden' },
  bar: { height: 8, borderRadius: radius.full },
});
