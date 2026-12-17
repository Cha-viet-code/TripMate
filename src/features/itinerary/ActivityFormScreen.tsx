import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { ChipGroup } from '../../components/ChipGroup';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { FormScreen } from '../../components/FormScreen';
import { LoadingView } from '../../components/LoadingView';
import { StatusBanner } from '../../components/StatusBanner';
import { TextField } from '../../components/TextField';
import { TimeField } from '../../components/PickerField';
import { enumerateDates } from '../../lib/dates';
import { formatDate } from '../../lib/format';
import { ACTIVITY_TITLE_PRESETS, TIME_PRESETS } from '../../lib/presets';
import { validateActivity, type ActivityFormValues, type FieldErrors } from '../../lib/validation';
import type { TripScreenProps } from '../../navigation/types';
import { colors, fontSize, spacing } from '../../theme';
import { useUid } from '../auth/AuthContext';
import { useActivities, useTrip } from '../trips/hooks';
import { createActivity, deleteActivity, newActivityId, updateActivity } from './activityRepository';

const TIME_OPTIONS = TIME_PRESETS.map(t => ({ value: t.value as string, label: t.label }));
const TITLE_OPTIONS = ACTIVITY_TITLE_PRESETS.map(t => ({ value: t as string, label: t }));

/** M07 · Thêm/sửa hoạt động. Mở từ một ngày thì điền sẵn ngày đó. */
export function ActivityFormScreen({ navigation, route }: TripScreenProps<'ActivityForm'>) {
  const { tripId, activityId, date: initialDate, prefill } = route.params;
  const uid = useUid();
  const trip = useTrip(uid, tripId);
  const activities = useActivities(uid, tripId);
  const existing = activities.data?.find(a => a.id === activityId);
  const isEdit = !!activityId;

  const createId = useRef<string | null>(null);
  const [values, setValues] = useState<ActivityFormValues>({
    date: initialDate,
    startTime: prefill?.startTime ?? '',
    title: prefill?.title ?? '',
    locationText: prefill?.locationText ?? '',
    note: prefill?.note ?? '',
    isDone: false,
  });
  const [initialized, setInitialized] = useState(!isEdit);
  const [errors, setErrors] = useState<FieldErrors<keyof ActivityFormValues>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (isEdit && !initialized && existing) {
      setValues({
        date: existing.date,
        startTime: existing.startTime,
        title: existing.title,
        locationText: existing.locationText,
        note: existing.note,
        isDone: existing.isDone,
      });
      setInitialized(true);
    }
  }, [isEdit, initialized, existing]);

  const dates = useMemo(
    () => (trip.data ? enumerateDates(trip.data.startDate, trip.data.endDate) : []),
    [trip.data],
  );

  const set = (key: 'startTime' | 'title' | 'locationText' | 'note') => (text: string) =>
    setValues(v => ({ ...v, [key]: text }));

  const backToSchedule = (date: string) =>
    navigation.popTo('TripDetail', { tripId, screen: 'Schedule', params: { tripId, date } });

  const onSave = async () => {
    if (!trip.data) {
      return;
    }
    const result = validateActivity(values, trip.data.startDate, trip.data.endDate);
    setFormError(null);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    let r;
    if (activityId) {
      r = await updateActivity(uid, tripId, activityId, result.value);
    } else {
      createId.current ??= newActivityId(uid, tripId);
      r = await createActivity(uid, tripId, createId.current, result.value);
    }
    setSaving(false);
    if (!r.ok) {
      setFormError(r.message);
      return;
    }
    backToSchedule(result.value.date);
  };

  const onDelete = async () => {
    if (!activityId) {
      return;
    }
    setSaving(true);
    const r = await deleteActivity(uid, tripId, activityId);
    setSaving(false);
    setConfirming(false);
    if (!r.ok) {
      setFormError(r.message);
      return;
    }
    backToSchedule(values.date);
  };

  const loadError = trip.error ?? activities.error;
  if (!trip.data || (isEdit && !initialized)) {
    if (loadError || trip.data === null || (isEdit && activities.data && !existing)) {
      return (
        <View style={styles.pad}>
          <StatusBanner
            kind="error"
            message={loadError?.message ?? 'Không tìm thấy hoạt động này.'}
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
      <Text style={styles.label}>Ngày</Text>
      <ChipGroup
        accessibilityLabel="Ngày của hoạt động"
        options={dates.map(d => ({ value: d, label: formatDate(d) }))}
        selected={values.date}
        onSelect={d => setValues(v => ({ ...v, date: d }))}
      />
      {errors.date ? <Text style={styles.error}>{errors.date}</Text> : null}
      <View style={styles.gap} />
      <TimeField label="Giờ bắt đầu" value={values.startTime} onChange={set('startTime')} error={errors.startTime} />
      <ChipGroup
        accessibilityLabel="Giờ gợi ý"
        options={TIME_OPTIONS}
        selected={values.startTime}
        onSelect={set('startTime')}
      />
      <View style={styles.gap} />
      <Text style={styles.label}>Hoạt động</Text>
      <ChipGroup
        accessibilityLabel="Hoạt động thường gặp"
        options={TITLE_OPTIONS}
        selected={values.title}
        onSelect={set('title')}
      />
      <View style={styles.gap} />
      <TextField label="Hoặc tự đặt tên" value={values.title} onChangeText={set('title')} placeholder="Biển Mỹ Khê" error={errors.title} />
      <TextField label="Địa điểm (tùy chọn)" value={values.locationText} onChangeText={set('locationText')} placeholder="Bãi biển Mỹ Khê" error={errors.locationText} />
      <TextField label="Ghi chú (tùy chọn)" value={values.note} onChangeText={set('note')} multiline style={styles.note} error={errors.note} />
      {existing?.pending ? <StatusBanner kind="warning" message="Hoạt động này đang đồng bộ." /> : null}
      {formError ? <StatusBanner kind="error" message={formError} /> : null}
      <View style={styles.actions}>
        <Button label="Lưu" onPress={onSave} loading={saving} />
        {isEdit ? <Button label="Xóa hoạt động" variant="danger" onPress={() => setConfirming(true)} disabled={saving} /> : null}
      </View>
      <ConfirmDialog
        visible={confirming}
        title="Xóa hoạt động?"
        message={`"${values.title}" sẽ bị xóa khỏi lịch trình.`}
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
  label: { fontSize: fontSize.small, color: colors.text, fontWeight: '600', marginBottom: spacing.xs },
  error: { color: colors.danger, fontSize: fontSize.caption, marginTop: spacing.xs },
  gap: { height: spacing.md },
  note: { minHeight: 96, textAlignVertical: 'top', paddingTop: spacing.sm },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
});
