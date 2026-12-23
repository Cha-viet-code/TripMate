import React, { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import type { IconName } from '../assets/images';
import { Button } from './Button';
import { Icon } from './Icon';
import {
  isoFromLocalDate,
  localDateFromIso,
  localDateFromTime,
  timeFromLocalDate,
  todayInVietnam,
} from '../lib/dates';
import { formatDate } from '../lib/format';
import { colors, fontSize, radius, shadow, size, spacing } from '../theme';

interface FieldShellProps {
  label: string;
  display: string;
  placeholder: string;
  icon: IconName;
  error?: string;
  onPress: () => void;
}

/** Ô trông như ô nhập nhưng bấm vào để mở bộ chọn. */
function FieldShell({ label, display, placeholder, icon, error, onPress }: FieldShellProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${display || 'chưa chọn'}`}
        accessibilityHint="Mở bộ chọn"
        onPress={onPress}
        style={({ pressed }) => [styles.box, error ? styles.boxError : null, pressed && styles.pressed]}>
        <Icon name={icon} />
        <Text style={[styles.value, !display && styles.placeholder]} numberOfLines={1}>
          {display || placeholder}
        </Text>
      </Pressable>
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

interface SheetProps {
  visible: boolean;
  title: string;
  onCancel: () => void;
  onDone: () => void;
  children: React.ReactNode;
}

/** Khung đáy màn hình chứa bộ chọn trên iOS (Android dùng hộp thoại hệ thống). */
function PickerSheet({ visible, title, onCancel, onDone, children }: SheetProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel="Đóng bộ chọn" />
      <View style={styles.sheet}>
        <Text style={styles.sheetTitle}>{title}</Text>
        {children}
        <View style={styles.sheetActions}>
          <Button label="Hủy" variant="secondary" flex onPress={onCancel} />
          <Button label="Xong" flex onPress={onDone} />
        </View>
      </View>
    </Modal>
  );
}

interface DateFieldProps {
  label: string;
  /** YYYY-MM-DD hoặc '' khi chưa chọn. */
  value: string;
  onChange: (iso: string) => void;
  /** YYYY-MM-DD */
  minimumDate?: string;
  maximumDate?: string;
  error?: string;
  placeholder?: string;
}

/** Chọn ngày bằng lịch thay vì gõ "10/10/2026". */
export function DateField({ label, value, onChange, minimumDate, maximumDate, error, placeholder = 'Chọn ngày' }: DateFieldProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Date>(new Date());
  const min = minimumDate ? localDateFromIso(minimumDate) ?? undefined : undefined;
  const max = maximumDate ? localDateFromIso(maximumDate) ?? undefined : undefined;

  const initial = () => localDateFromIso(value) ?? min ?? localDateFromIso(todayInVietnam()) ?? new Date();

  const onPress = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: initial(),
        mode: 'date',
        minimumDate: min,
        maximumDate: max,
        onValueChange: (_e, d) => onChange(isoFromLocalDate(d)),
      });
      return;
    }
    setDraft(initial());
    setOpen(true);
  };

  return (
    <>
      <FieldShell label={label} display={value ? formatDate(value) : ''} placeholder={placeholder} icon="calendar" error={error} onPress={onPress} />
      {Platform.OS === 'ios' ? (
        <PickerSheet
          visible={open}
          title={label}
          onCancel={() => setOpen(false)}
          onDone={() => {
            onChange(isoFromLocalDate(draft));
            setOpen(false);
          }}>
          <DateTimePicker
            value={draft}
            mode="date"
            display="inline"
            locale="vi-VN"
            minimumDate={min}
            maximumDate={max}
            accentColor={colors.primary}
            onValueChange={(_e, d) => setDraft(d)}
          />
        </PickerSheet>
      ) : null}
    </>
  );
}

interface TimeFieldProps {
  label: string;
  /** HH:mm hoặc '' khi chưa chọn. */
  value: string;
  onChange: (time: string) => void;
  error?: string;
  placeholder?: string;
}

/** Chọn giờ bằng đồng hồ 24 giờ thay vì gõ "08:30". */
export function TimeField({ label, value, onChange, error, placeholder = 'Chọn giờ' }: TimeFieldProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Date>(new Date());

  const onPress = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: localDateFromTime(value),
        mode: 'time',
        is24Hour: true,
        onValueChange: (_e, d) => onChange(timeFromLocalDate(d)),
      });
      return;
    }
    setDraft(localDateFromTime(value));
    setOpen(true);
  };

  return (
    <>
      <FieldShell label={label} display={value} placeholder={placeholder} icon="clock" error={error} onPress={onPress} />
      {Platform.OS === 'ios' ? (
        <PickerSheet
          visible={open}
          title={label}
          onCancel={() => setOpen(false)}
          onDone={() => {
            onChange(timeFromLocalDate(draft));
            setOpen(false);
          }}>
          <DateTimePicker
            value={draft}
            mode="time"
            display="spinner"
            locale="vi-VN"
            minuteInterval={5}
            onValueChange={(_e, d) => setDraft(d)}
          />
        </PickerSheet>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  label: { fontSize: fontSize.small, color: colors.text, marginBottom: spacing.xs + 2, fontWeight: '600' },
  box: {
    minHeight: size.input,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm + 4,
    gap: spacing.sm,
  },
  boxError: { borderColor: colors.danger, borderWidth: 2 },
  pressed: { backgroundColor: colors.primarySoft },
  value: { flex: 1, fontSize: fontSize.body, color: colors.text },
  placeholder: { color: colors.textMuted },
  error: { color: colors.danger, fontSize: fontSize.caption, marginTop: spacing.xs },
  backdrop: { flex: 1, backgroundColor: 'rgba(27, 54, 93, 0.4)' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
    ...shadow.raised,
  },
  sheetTitle: { fontSize: fontSize.subtitle, fontWeight: '700', color: colors.text, textAlign: 'center' },
  sheetActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
