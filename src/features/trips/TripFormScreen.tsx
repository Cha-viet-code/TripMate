import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FormScreen } from '../../components/FormScreen';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { LoadingView } from '../../components/LoadingView';
import { StatusBanner } from '../../components/StatusBanner';
import { activitiesOutsideRange } from '../../lib/activities';
import { formatDate } from '../../lib/format';
import {
  validateTrip,
  type FieldErrors,
  type TripFormValues,
} from '../../lib/validation';
import type { TripScreenProps } from '../../navigation/types';
import type { Activity } from '../../types/domain';
import { colors, fontSize, spacing } from '../../theme';
import { useUid } from '../auth/AuthContext';
import { useActivities, useTrip } from './hooks';
import { createTrip, newTripId, updateTrip } from './tripRepository';

const EMPTY: TripFormValues = {
  title: '',
  destination: '',
  startDate: '',
  endDate: '',
  travelerCount: '1',
  budgetVnd: '0',
};

const digitsOnly = (s: string) => s.replace(/\D/g, '');

/** M04 · Tạo hoặc sửa chuyến. */
export function TripFormScreen({ navigation, route }: TripScreenProps<'TripForm'>) {
  const uid = useUid();
  const editingId = route.params?.tripId;
  const isEdit = !!editingId;
  const trip = useTrip(uid, editingId);
  // Lịch mới nhất của chuyến, dùng để kiểm tra khi thu hẹp khoảng ngày (U06).
  const activities = useActivities(uid, editingId);

  // Giữ id tạo mới khi gửi lại sau lỗi để không tạo bản ghi trùng.
  const createId = useRef<string | null>(null);
  const [values, setValues] = useState<TripFormValues>(EMPTY);
  const [initialized, setInitialized] = useState(!isEdit);
  const [errors, setErrors] = useState<FieldErrors<keyof TripFormValues>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [outside, setOutside] = useState<Activity[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit && !initialized && trip.data) {
      const t = trip.data;
      setValues({
        title: t.title,
        destination: t.destination,
        startDate: formatDate(t.startDate),
        endDate: formatDate(t.endDate),
        travelerCount: String(t.travelerCount),
        budgetVnd: String(t.budgetVnd),
      });
      setInitialized(true);
    }
  }, [isEdit, initialized, trip.data]);

  const set = (key: keyof TripFormValues) => (text: string) =>
    setValues(v => ({ ...v, [key]: text }));

  const onSave = async () => {
    const result = validateTrip(values);
    setFormError(null);
    setOutside([]);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    const input = result.value;

    if (isEdit) {
      const out = activitiesOutsideRange(activities.data ?? [], input.startDate, input.endDate);
      if (out.length > 0) {
        setOutside(out);
        return; // Giữ khoảng cũ cho đến khi người dùng xử lý các hoạt động này.
      }
    }

    setSaving(true);
    if (editingId) {
      const r = await updateTrip(uid, editingId, input);
      setSaving(false);
      if (!r.ok) {
        setFormError(r.message);
        return;
      }
      navigation.goBack();
    } else {
      createId.current ??= newTripId(uid);
      const r = await createTrip(uid, createId.current, input);
      setSaving(false);
      if (!r.ok) {
        setFormError(r.message);
        return;
      }
      navigation.replace('TripDetail', { tripId: r.data });
    }
  };

  if (isEdit && !initialized) {
    if (trip.error) {
      return (
        <View style={styles.pad}>
          <StatusBanner kind="error" message={trip.error.message} actionLabel="Quay lại" onAction={() => navigation.goBack()} />
        </View>
      );
    }
    return <LoadingView />;
  }

  return (
    <FormScreen>
      <TextField label="Tên chuyến" value={values.title} onChangeText={set('title')} maxLength={120} error={errors.title} placeholder="Đà Nẵng 2026" />
      <TextField label="Điểm đến" value={values.destination} onChangeText={set('destination')} maxLength={120} error={errors.destination} placeholder="Đà Nẵng" />
      <View style={styles.row}>
        <View style={styles.col}>
          <TextField label="Ngày bắt đầu" value={values.startDate} onChangeText={set('startDate')} placeholder="10/10/2026" keyboardType="numbers-and-punctuation" error={errors.startDate} />
        </View>
        <View style={styles.col}>
          <TextField label="Ngày kết thúc" value={values.endDate} onChangeText={set('endDate')} placeholder="13/10/2026" keyboardType="numbers-and-punctuation" error={errors.endDate} />
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.col}>
          <TextField label="Số người" value={values.travelerCount} onChangeText={t => set('travelerCount')(digitsOnly(t))} keyboardType="number-pad" error={errors.travelerCount} />
        </View>
        <View style={styles.col}>
          <TextField label="Ngân sách (₫)" value={values.budgetVnd} onChangeText={t => set('budgetVnd')(digitsOnly(t))} keyboardType="number-pad" error={errors.budgetVnd} />
        </View>
      </View>

      {outside.length > 0 ? (
        <View style={styles.outside} accessibilityRole="alert">
          <Text style={styles.outsideTitle}>
            {outside.length} hoạt động nằm ngoài khoảng ngày mới. Hãy chuyển sang ngày khác hoặc xóa chúng trong Lịch trình trước khi lưu:
          </Text>
          {outside.map(a => (
            <Text key={a.id} style={styles.outsideItem}>
              • {formatDate(a.date)} {a.startTime} – {a.title}
            </Text>
          ))}
        </View>
      ) : null}
      {formError ? <StatusBanner kind="error" message={formError} /> : null}
      <Button label={isEdit ? 'Lưu thay đổi' : 'Tạo chuyến'} onPress={onSave} loading={saving} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  col: { flex: 1 },
  outside: { backgroundColor: colors.dangerSurface, borderRadius: spacing.sm, padding: spacing.md, marginBottom: spacing.md, gap: spacing.xs },
  outsideTitle: { color: colors.danger, fontSize: fontSize.body },
  outsideItem: { color: colors.text, fontSize: fontSize.body },
});
