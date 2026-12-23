import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FormScreen } from '../../components/FormScreen';
import { TextField } from '../../components/TextField';
import { Button } from '../../components/Button';
import { LoadingView } from '../../components/LoadingView';
import { StatusBanner } from '../../components/StatusBanner';
import { ChipGroup } from '../../components/ChipGroup';
import { DateField } from '../../components/PickerField';
import { Stepper } from '../../components/Stepper';
import { MemberEditor } from '../../components/MemberEditor';
import { activitiesOutsideRange } from '../../lib/activities';
import { addDays, enumerateDates, parseDisplayDate, todayInVietnam } from '../../lib/dates';
import { formatDate, formatVnd } from '../../lib/format';
import { BUDGET_PRESETS_VND, POPULAR_DESTINATIONS, TRIP_LENGTHS, shortVnd } from '../../lib/presets';
import {
  validateTrip,
  type FieldErrors,
  type TripFormValues,
} from '../../lib/validation';
import type { TripScreenProps } from '../../navigation/types';
import type { Activity } from '../../types/domain';
import { colors, fontSize, radius, spacing } from '../../theme';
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
  members: [],
};

const DESTINATION_OPTIONS = POPULAR_DESTINATIONS.map(d => ({ value: d as string, label: d }));
const LENGTH_OPTIONS = TRIP_LENGTHS.map(n => ({ value: String(n), label: `${n} ngày` }));
const BUDGET_OPTIONS = BUDGET_PRESETS_VND.map(n => ({ value: String(n), label: shortVnd(n) }));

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
  const [values, setValues] = useState<TripFormValues>(() => {
    const destination = route.params?.destination;
    return destination
      ? { ...EMPTY, destination, title: `${destination} ${todayInVietnam().slice(0, 4)}` }
      : EMPTY;
  });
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
        members: t.members,
      });
      setInitialized(true);
    }
  }, [isEdit, initialized, trip.data]);

  const set = (key: Exclude<keyof TripFormValues, 'members'>) => (text: string) =>
    setValues(v => ({ ...v, [key]: text }));

  const startIso = parseDisplayDate(values.startDate) ?? '';
  const endIso = parseDisplayDate(values.endDate) ?? '';
  const currentLength = startIso && endIso && endIso >= startIso
    ? String(enumerateDates(startIso, endIso).length)
    : '';

  /** Chọn điểm đến; tên chuyến tự điền "Điểm đến + năm" nếu người dùng chưa tự đặt. */
  const pickDestination = (destination: string) =>
    setValues(v => {
      const year = (parseDisplayDate(v.startDate) ?? todayInVietnam()).slice(0, 4);
      const autoTitle = (d: string) => (d.trim() ? `${d.trim()} ${year}` : '');
      const titleIsAuto = v.title === '' || v.title === autoTitle(v.destination);
      return { ...v, destination, title: titleIsAuto ? autoTitle(destination) : v.title };
    });

  /** Đổi ngày bắt đầu và giữ nguyên số ngày của chuyến. */
  const pickStart = (iso: string) =>
    setValues(v => {
      const oldStart = parseDisplayDate(v.startDate);
      const oldEnd = parseDisplayDate(v.endDate);
      const days = oldStart && oldEnd && oldEnd >= oldStart ? enumerateDates(oldStart, oldEnd).length : 0;
      const endDate = days > 0 ? formatDate(addDays(iso, days - 1)) : oldEnd && oldEnd >= iso ? v.endDate : formatDate(iso);
      return { ...v, startDate: formatDate(iso), endDate };
    });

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
      <Text style={styles.label}>Điểm đến</Text>
      <ChipGroup
        accessibilityLabel="Điểm đến phổ biến"
        options={DESTINATION_OPTIONS}
        selected={values.destination}
        onSelect={pickDestination}
      />
      <View style={styles.gap} />
      <TextField
        label="Hoặc nhập điểm đến khác"
        value={values.destination}
        onChangeText={pickDestination}
        maxLength={120}
        error={errors.destination}
        placeholder="Ví dụ: Côn Đảo"
      />
      <TextField label="Tên chuyến" value={values.title} onChangeText={set('title')} maxLength={120} error={errors.title} placeholder="Tự điền theo điểm đến" />
      <View style={styles.row}>
        <View style={styles.col}>
          <DateField label="Ngày bắt đầu" value={startIso} onChange={pickStart} error={errors.startDate} />
        </View>
        <View style={styles.col}>
          <DateField label="Ngày kết thúc" value={endIso} onChange={iso => set('endDate')(formatDate(iso))} minimumDate={startIso || undefined} error={errors.endDate} />
        </View>
      </View>
      {startIso ? (
        <>
          <Text style={styles.label}>Đi mấy ngày?</Text>
          <ChipGroup
            accessibilityLabel="Số ngày của chuyến"
            options={LENGTH_OPTIONS}
            selected={currentLength}
            onSelect={n => set('endDate')(formatDate(addDays(startIso, Number(n) - 1)))}
          />
          <View style={styles.gap} />
        </>
      ) : null}
      <Stepper
        label="Số người"
        unit="người"
        value={Math.max(1, Number(values.travelerCount) || 1)}
        onChange={n => set('travelerCount')(String(n))}
        min={Math.max(1, values.members?.length ?? 0)}
        error={errors.travelerCount}
      />
      <MemberEditor
        members={values.members ?? []}
        onChange={members =>
          setValues(v => ({
            ...v,
            members,
            travelerCount: String(Math.max(Number(v.travelerCount) || 1, members.length)),
          }))
        }
        error={errors.members}
      />
      <Text style={styles.label}>Ngân sách</Text>
      <ChipGroup
        accessibilityLabel="Mức ngân sách gợi ý"
        options={BUDGET_OPTIONS}
        selected={values.budgetVnd}
        onSelect={set('budgetVnd')}
      />
      <View style={styles.gap} />
      <TextField
        label="Hoặc nhập số khác (₫)"
        value={values.budgetVnd}
        onChangeText={t => set('budgetVnd')(digitsOnly(t))}
        keyboardType="number-pad"
        error={errors.budgetVnd}
        hint={Number(values.budgetVnd) > 0 ? formatVnd(Number(values.budgetVnd)) : undefined}
      />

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
      <View style={styles.submit}>
        <Button label={isEdit ? 'Lưu thay đổi' : 'Tạo chuyến'} onPress={onSave} loading={saving} />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  col: { flex: 1 },
  submit: { marginTop: spacing.sm },
  label: { fontSize: fontSize.small, color: colors.text, fontWeight: '600', marginBottom: spacing.xs },
  gap: { height: spacing.md },
  outside: { backgroundColor: colors.dangerSurface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md, gap: spacing.xs },
  outsideTitle: { color: colors.danger, fontSize: fontSize.body },
  outsideItem: { color: colors.text, fontSize: fontSize.body },
});
