import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../components/Card';
import { ProgressBar } from '../../components/ProgressBar';
import { formatVnd } from '../../lib/format';
import { balance, totalSpent } from '../../lib/money';
import { budgetLevel } from '../../lib/spending';
import type { Expense } from '../../types/domain';
import { colors, fontSize, radius, spacing } from '../../theme';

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
  const over = left < 0;
  const near = budgetLevel(budgetVnd, spent) === 'near';
  const percent = budgetVnd > 0 ? Math.round((spent / budgetVnd) * 100) : spent > 0 ? 100 : 0;
  return (
    <Card title="Ngân sách chuyến" aside={`Đã chi ${percent}%`}>
      <View accessibilityLiveRegion="polite">
        <Text style={[styles.bigLabel, over && styles.danger]}>{over ? 'Vượt ngân sách' : 'Còn lại'}</Text>
        <Text style={[styles.bigValue, over && styles.danger]} numberOfLines={1} adjustsFontSizeToFit>
          {formatVnd(over ? -left : left)}
        </Text>
      </View>
      <ProgressBar percent={percent} color={over ? colors.danger : near ? colors.warning : colors.accent} />
      <View style={styles.grid}>
        <Cell label="Ngân sách" value={formatVnd(budgetVnd)} />
        <View style={styles.divider} />
        <Cell label="Đã chi" value={formatVnd(spent)} />
      </View>
      {over ? <Text style={styles.overText}>Bạn đã chi vượt ngân sách. Hãy xem lại các khoản chi.</Text> : null}
      {near ? (
        <View style={styles.nearBox} accessibilityRole="alert">
          <Text style={styles.nearText}>
            Sắp vượt ngân sách: đã chi {percent}%, chỉ còn {formatVnd(left)}. Hãy cân nhắc các khoản tiếp theo.
          </Text>
        </View>
      ) : null}
    </Card>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.cell}>
      <Text style={styles.cellLabel}>{label}</Text>
      <Text style={styles.cellValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bigLabel: { fontSize: fontSize.small, color: colors.textMuted, fontWeight: '600' },
  bigValue: { fontSize: fontSize.display, fontWeight: '800', color: colors.primary, marginTop: 2 },
  danger: { color: colors.danger },
  grid: { flexDirection: 'row', marginTop: spacing.xs },
  divider: { width: 1, backgroundColor: colors.border, marginHorizontal: spacing.md },
  cell: { flex: 1, gap: 2 },
  cellLabel: { fontSize: fontSize.caption, color: colors.textMuted },
  cellValue: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  nearBox: { backgroundColor: colors.warningSurface, borderRadius: radius.md, padding: spacing.sm },
  nearText: { fontSize: fontSize.small, color: colors.warning, fontWeight: '600' },
  overText: { fontSize: fontSize.small, color: colors.danger, fontWeight: '600' },
});
