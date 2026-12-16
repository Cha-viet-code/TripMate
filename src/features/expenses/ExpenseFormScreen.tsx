import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { ChipGroup } from '../../components/ChipGroup';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { FormScreen } from '../../components/FormScreen';
import { LoadingView } from '../../components/LoadingView';
import { StatusBanner } from '../../components/StatusBanner';
import { TextField } from '../../components/TextField';
import { todayInVietnam } from '../../lib/dates';
import { formatDate } from '../../lib/format';
import {
  CATEGORY_LABELS,
  validateExpense,
  type ExpenseFormValues,
  type FieldErrors,
} from '../../lib/validation';
import type { TripScreenProps } from '../../navigation/types';
import { EXPENSE_CATEGORIES } from '../../types/domain';
import { colors, fontSize, spacing } from '../../theme';
import { useUid } from '../auth/AuthContext';
import { useExpenses } from '../trips/hooks';
import { createExpense, deleteExpense, newExpenseId, updateExpense } from './expenseRepository';

const CATEGORY_OPTIONS = EXPENSE_CATEGORIES.map(c => ({ value: c, label: CATEGORY_LABELS[c] }));

/** M09 · Thêm/sửa khoản chi. Chặn số tiền 0 hoặc âm. */
export function ExpenseFormScreen({ navigation, route }: TripScreenProps<'ExpenseForm'>) {
  const { tripId, expenseId } = route.params;
  const uid = useUid();
  const expenses = useExpenses(uid, tripId);
  const existing = expenses.data?.find(e => e.id === expenseId);
  const isEdit = !!expenseId;

  const createId = useRef<string | null>(null);
  const [values, setValues] = useState<ExpenseFormValues>({
    title: '',
    amountVnd: '',
    category: '',
    spentDate: formatDate(todayInVietnam()),
  });
  const [initialized, setInitialized] = useState(!isEdit);
  const [errors, setErrors] = useState<FieldErrors<keyof ExpenseFormValues>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (isEdit && !initialized && existing) {
      setValues({
        title: existing.title,
        amountVnd: String(existing.amountVnd),
        category: existing.category,
        spentDate: formatDate(existing.spentDate),
      });
      setInitialized(true);
    }
  }, [isEdit, initialized, existing]);

  const onSave = async () => {
    const result = validateExpense(values);
    setFormError(null);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    let r;
    if (expenseId) {
      r = await updateExpense(uid, tripId, expenseId, result.value);
    } else {
      createId.current ??= newExpenseId(uid, tripId);
      r = await createExpense(uid, tripId, createId.current, result.value);
    }
    setSaving(false);
    if (!r.ok) {
      setFormError(r.message);
      return;
    }
    navigation.goBack();
  };

  const onDelete = async () => {
    if (!expenseId) {
      return;
    }
    setSaving(true);
    const r = await deleteExpense(uid, tripId, expenseId);
    setSaving(false);
    setConfirming(false);
    if (!r.ok) {
      setFormError(r.message);
      return;
    }
    navigation.goBack();
  };

  if (isEdit && !initialized) {
    if (expenses.error || (expenses.data && !existing)) {
      return (
        <View style={styles.pad}>
          <StatusBanner
            kind="error"
            message={expenses.error?.message ?? 'Không tìm thấy khoản chi này.'}
            actionLabel="Quay lại"
            onAction={() => navigation.goBack()}
          />
        </View>
      );
    }
    return <LoadingView />;
  }

  return (
    <FormScreen>
      <TextField label="Tên khoản chi" value={values.title} onChangeText={t => setValues(v => ({ ...v, title: t }))} placeholder="Ăn sáng" error={errors.title} />
      <TextField
        label="Số tiền (₫)"
        value={values.amountVnd}
        onChangeText={t => setValues(v => ({ ...v, amountVnd: t.replace(/\D/g, '') }))}
        keyboardType="number-pad"
        placeholder="120000"
        error={errors.amountVnd}
      />
      <Text style={styles.label}>Danh mục</Text>
      <ChipGroup
        accessibilityLabel="Danh mục chi phí"
        options={CATEGORY_OPTIONS}
        selected={values.category}
        onSelect={c => setValues(v => ({ ...v, category: c }))}
      />
      {errors.category ? <Text style={styles.error}>{errors.category}</Text> : null}
      <View style={styles.gap} />
      <TextField
        label="Ngày chi"
        value={values.spentDate}
        onChangeText={t => setValues(v => ({ ...v, spentDate: t }))}
        placeholder="10/10/2026"
        keyboardType="numbers-and-punctuation"
        error={errors.spentDate}
      />
      {existing?.pending ? <StatusBanner kind="warning" message="Khoản chi này đang đồng bộ." /> : null}
      {formError ? <StatusBanner kind="error" message={formError} /> : null}
      <View style={styles.actions}>
        <Button label="Lưu" onPress={onSave} loading={saving} />
        {isEdit ? <Button label="Xóa khoản chi" variant="danger" onPress={() => setConfirming(true)} disabled={saving} /> : null}
      </View>
      <ConfirmDialog
        visible={confirming}
        title="Xóa khoản chi?"
        message={`"${values.title}" sẽ bị xóa và số dư được tính lại.`}
        confirmLabel="Xóa"
        loading={saving}
        onCancel={() => setConfirming(false)}
        onConfirm={onDelete}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.md },
  label: { fontSize: fontSize.caption, color: colors.text, fontWeight: '600', marginBottom: spacing.xs },
  error: { color: colors.danger, fontSize: fontSize.caption, marginTop: spacing.xs },
  gap: { height: spacing.md },
  actions: { gap: spacing.sm },
});
