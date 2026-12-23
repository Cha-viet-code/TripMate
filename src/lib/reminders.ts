import { isIsoDate, isTime } from './dates';
import type { Activity } from '../types/domain';

/** Nhắc trước bao nhiêu phút; null = tắt. */
export type ReminderLead = 0 | 15 | 30 | 60 | null;

export const REMINDER_OPTIONS: ReadonlyArray<{ value: string; label: string; lead: ReminderLead }> = [
  { value: 'off', label: 'Tắt', lead: null },
  { value: '0', label: 'Đúng giờ', lead: 0 },
  { value: '15', label: 'Trước 15 phút', lead: 15 },
  { value: '30', label: 'Trước 30 phút', lead: 30 },
  { value: '60', label: 'Trước 1 giờ', lead: 60 },
];

export interface PlannedReminder {
  id: string;
  timestamp: number;
  title: string;
  body: string;
}

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Thời điểm bắt đầu hoạt động (giờ Việt Nam) → mili giây UTC. */
export function activityStartMs(date: string, time: string): number | null {
  if (!isIsoDate(date) || !isTime(time)) {
    return null;
  }
  const [y, m, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  return Date.UTC(y, m - 1, d, h, mi) - VN_OFFSET_MS;
}

/** Tiền tố id của mọi thông báo nhắc lịch, chung cho tất cả chuyến. */
export const REMINDER_ID_PREFIX = 'act-';

export const reminderPrefix = (tripId: string) => `${REMINDER_ID_PREFIX}${tripId}-`;

/** Danh sách thông báo cần hẹn: hoạt động chưa xong và thời điểm nhắc còn ở tương lai. */
export function planReminders(
  tripId: string,
  activities: ReadonlyArray<Pick<Activity, 'id' | 'date' | 'startTime' | 'title' | 'locationText' | 'isDone'>>,
  lead: ReminderLead,
  now: number,
): PlannedReminder[] {
  if (lead === null) {
    return [];
  }
  const out: PlannedReminder[] = [];
  for (const a of activities) {
    const start = activityStartMs(a.date, a.startTime);
    if (a.isDone || start === null) {
      continue;
    }
    const at = start - lead * 60_000;
    if (at <= now) {
      continue;
    }
    const when = lead === 0 ? `Bắt đầu lúc ${a.startTime}` : `${lead === 60 ? '1 giờ' : `${lead} phút`} nữa, lúc ${a.startTime}`;
    out.push({
      id: `${reminderPrefix(tripId)}${a.id}`,
      timestamp: at,
      title: a.title,
      body: a.locationText ? `${when} · ${a.locationText}` : when,
    });
  }
  return out.sort((x, y) => x.timestamp - y.timestamp);
}
