import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { ProgressBar } from '../../components/ProgressBar';
import { formatVnd } from '../../lib/format';
import { balance, totalSpent } from '../../lib/money';
import { budgetLevel } from '../../lib/spending';
import type { Expense } from '../../types/domain';
import { colors, fontSize, gradient, hues, radius, shadow, spacing } from '../../theme';

interface Props {
  budgetVnd: number;
  expenses: ReadonlyArray<Pick<Expense, 'amountVnd'>>;
}

/**
 * Ngân sách, đã chi, còn lại (U04). Khi vượt ngân sách hiển thị số tiền vượt
 * bằng chữ và màu, không chỉ dựa vào màu.
 */
export function BudgetSummary({ budgetVnd, expenses }: Props) {
  const spent = totalSpent(expenses);
  const left = balance(budgetVnd, expenses);
  const level = budgetLevel(budgetVnd, spent);
  if (level === 'none') {
    return (
      <Card icon="wallet" title="Chi phí chuyến">
        <View accessibilityLiveRegion="polite">
          <Text style={styles.bigLabel}>Đã chi</Text>
          <Text style={styles.bigValue} numberOfLines={1} adjustsFontSizeToFit>
            {formatVnd(spent)}
          </Text>
        </View>
        <Text style={styles.noBudget}>Chưa đặt ngân sách. Thêm trong phần Sửa chuyến để theo dõi số tiền còn lại.</Text>
      </Card>
    );
  }
  const over = level === 'over';
  const near = level === 'near';
  const percent = Math.round((spent / budgetVnd) * 100);
  const on = near ? hues.mango.onSolid : colors.onPrimary;
  const text = { color: on };
  return (
    <View style={[styles.panel, gradient(over ? 'crimson' : near ? 'mango' : 'lagoon')]}>
      <View style={styles.head}>
        <Icon name="wallet" size={22} color={on} />
        <Text style={[styles.headTitle, text]}>Ngân sách chuyến</Text>
        <Text style={[styles.headAside, text]}>{`Đã chi ${percent}%`}</Text>
      </View>
      <View accessibilityLiveRegion="polite">
        <Text style={[styles.bigLabel, text]}>{over ? 'Vượt ngân sách' : 'Còn lại'}</Text>
        <Text style={[styles.bigValue, text]} numberOfLines={1} adjustsFontSizeToFit>
          {formatVnd(over ? -left : left)}
        </Text>
      </View>
      <ProgressBar
        percent={percent}
        color={near ? hues.mango.onSolid : over ? colors.onPrimary : colors.accent}
        trackColor={near ? 'rgba(61, 38, 0, 0.18)' : 'rgba(255, 255, 255, 0.28)'}
      />
      <View style={styles.grid}>
        <Cell label="Ngân sách" value={formatVnd(budgetVnd)} color={on} />
        <View style={[styles.divider, { backgroundColor: on }]} />
        <Cell label="Đã chi" value={formatVnd(spent)} color={on} />
      </View>
      {over ? <Text style={[styles.note, text]}>Bạn đã chi vượt ngân sách. Hãy xem lại các khoản chi.</Text> : null}
      {near ? (
        <Text style={[styles.note, text]} accessibilityRole="alert">
          Sắp vượt ngân sách: đã chi {percent}%, chỉ còn {formatVnd(left)}. Hãy cân nhắc các khoản tiếp theo.
        </Text>
      ) : null}
    </View>
  );
}

function Cell({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.cell}>
      <Text style={[styles.cellLabel, { color }]}>{label}</Text>
      <Text style={[styles.cellValue, { color }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: radius.lg, padding: spacing.lg - 4, gap: spacing.sm + 4, ...shadow.raised },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headTitle: { flex: 1, fontSize: fontSize.body, fontWeight: '700' },
  headAside: { fontSize: fontSize.small, fontWeight: '700' },
  bigLabel: { fontSize: fontSize.small, color: colors.textMuted, fontWeight: '600' },
  bigValue: { fontSize: fontSize.display + 4, fontWeight: '800', color: colors.primary, marginTop: 2 },
  noBudget: { fontSize: fontSize.small, color: colors.textMuted, lineHeight: 20 },
  grid: { flexDirection: 'row', marginTop: spacing.xs },
  divider: { width: 1, opacity: 0.35, marginHorizontal: spacing.md },
  cell: { flex: 1, gap: 2 },
  cellLabel: { fontSize: fontSize.caption },
  cellValue: { fontSize: fontSize.body, fontWeight: '700' },
  note: { fontSize: fontSize.small, fontWeight: '600', lineHeight: 20 },
});
