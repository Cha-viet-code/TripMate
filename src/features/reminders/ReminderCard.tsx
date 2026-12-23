import React, { useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, Text } from 'react-native';
import { Card } from '../../components/Card';
import { ChipGroup } from '../../components/ChipGroup';
import { StatusBanner } from '../../components/StatusBanner';
import { REMINDER_OPTIONS, type ReminderLead } from '../../lib/reminders';
import type { Activity } from '../../types/domain';
import { colors, fontSize } from '../../theme';
import { currentLead, requestReminderPermission, syncReminders } from './reminderService';

interface Props {
  tripId: string;
  activities: ReadonlyArray<Activity> | undefined;
}

const valueOf = (lead: ReminderLead) => REMINDER_OPTIONS.find(o => o.lead === lead)?.value ?? 'off';

/** Bật/tắt nhắc lịch cho chuyến và giữ thông báo khớp với lịch mỗi khi lịch đổi. */
export function ReminderCard({ tripId, activities }: Props) {
  const [lead, setLead] = useState<ReminderLead | undefined>(undefined);
  const [count, setCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    currentLead(tripId)
      .then(l => mounted.current && setLead(l))
      .catch(() => mounted.current && setLead(null));
    return () => {
      mounted.current = false;
    };
  }, [tripId]);

  // Lịch thay đổi (thêm, sửa giờ, đánh dấu xong) thì hẹn lại.
  useEffect(() => {
    if (lead === undefined || !activities) {
      return;
    }
    syncReminders(tripId, activities, lead)
      .then(n => mounted.current && setCount(n))
      .catch(() => mounted.current && setError('Không hẹn được thông báo trên máy này.'));
  }, [tripId, activities, lead]);

  const choose = async (value: string) => {
    const next = REMINDER_OPTIONS.find(o => o.value === value)?.lead ?? null;
    setError(null);
    if (next !== null) {
      const ok = await requestReminderPermission().catch(() => false);
      if (!ok) {
        setDenied(true);
        return;
      }
    }
    setDenied(false);
    setLead(next);
  };

  return (
    <Card icon="bell" hue="mango" title="Nhắc lịch" aside={lead !== null && lead !== undefined ? `${count} thông báo đã hẹn` : undefined}>
      <Text style={styles.muted}>Điện thoại sẽ báo trước mỗi hoạt động chưa xong trong lịch trình.</Text>
      <ChipGroup accessibilityLabel="Nhắc trước" options={REMINDER_OPTIONS} selected={lead === undefined ? '' : valueOf(lead)} onSelect={choose} />
      {denied ? (
        <StatusBanner
          kind="warning"
          message="Bạn chưa cho phép TripMate gửi thông báo."
          actionLabel="Mở cài đặt"
          onAction={() => Linking.openSettings()}
        />
      ) : null}
      {error ? <StatusBanner kind="error" message={error} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  muted: { fontSize: fontSize.small, color: colors.textMuted },
});
