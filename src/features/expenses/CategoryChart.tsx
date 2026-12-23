import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../components/Card';
import { formatVnd } from '../../lib/format';
import { spendingByCategory } from '../../lib/spending';
import { CATEGORY_LABELS } from '../../lib/validation';
import type { Expense } from '../../types/domain';
import { CATEGORY_STYLE } from './categoryStyle';
import { colors, fontSize, radius, spacing } from '../../theme';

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
    <Card icon="tag" hue="pink" title="Chi tiêu theo danh mục">
      {/* Thanh tổng hợp chia tỉ lệ */}
      <View style={styles.stack} accessible accessibilityLabel={rows.map(r => `${CATEGORY_LABELS[r.category]} ${r.percent}%`).join(', ')}>
        {rows.map(r => (
          <View key={r.category} style={{ flex: r.amount, backgroundColor: CATEGORY_STYLE[r.category].hue.solid }} />
        ))}
      </View>
      {rows.map(r => (
        <View key={r.category} style={styles.row}>
          <View style={styles.rowHead}>
            <View style={[styles.dot, { backgroundColor: CATEGORY_STYLE[r.category].hue.solid }]} />
            <Text style={styles.name}>{CATEGORY_LABELS[r.category]}</Text>
            <Text style={styles.value}>
              {formatVnd(r.amount)} · {r.percent}%
            </Text>
          </View>
          <View style={[styles.track, { backgroundColor: CATEGORY_STYLE[r.category].hue.soft }]}>
            <View
              style={[styles.bar, { width: `${Math.max(2, Math.round((r.amount / max) * 100))}%`, backgroundColor: CATEGORY_STYLE[r.category].hue.solid }]}
            />
          </View>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'row', height: 20, borderRadius: radius.full, overflow: 'hidden', gap: 2, marginBottom: spacing.xs },
  row: { gap: spacing.xs },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  name: { flex: 1, fontSize: fontSize.small, color: colors.text, fontWeight: '600' },
  value: { fontSize: fontSize.small, color: colors.textMuted, fontWeight: '600' },
  track: { height: 10, borderRadius: radius.full,  overflow: 'hidden' },
  bar: { height: 10, borderRadius: radius.full },
});
