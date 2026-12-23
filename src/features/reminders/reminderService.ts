import notifee, { AndroidImportance, AuthorizationStatus, TriggerType } from 'react-native-notify-kit';
import { planReminders, REMINDER_ID_PREFIX, reminderPrefix, type ReminderLead } from '../../lib/reminders';
import type { Activity } from '../../types/domain';

/**
 * Thông báo nhắc lịch cục bộ (không cần máy chủ): hẹn giờ ngay trên máy.
 * Mức nhắc của mỗi chuyến được lưu trong dữ liệu của chính thông báo đã hẹn,
 * nên không cần thêm bộ nhớ riêng.
 */
const CHANNEL_ID = 'activity-reminders';

/** Chuyến đã xóa: lần đồng bộ đến muộn không được hẹn lại thông báo. */
const closedTrips = new Set<string>();

/** Chạy lần lượt, để lệnh hủy không bị một lần hẹn đang dở ghi đè. */
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const result = queue.then(job);
  queue = result.catch(() => {});
  return result;
}

async function cancelByPrefix(prefix: string): Promise<void> {
  const ids = (await notifee.getTriggerNotificationIds()).filter(id => id.startsWith(prefix));
  if (ids.length > 0) {
    await notifee.cancelTriggerNotifications(ids);
  }
}

/** Hủy mọi nhắc lịch của một chuyến (khi chuyến bị xóa khỏi danh sách). */
export function cancelTripReminders(tripId: string): Promise<void> {
  closedTrips.add(tripId);
  return enqueue(() => cancelByPrefix(reminderPrefix(tripId)));
}

/** Hủy nhắc lịch của tất cả chuyến (khi đăng xuất). */
export function cancelAllReminders(): Promise<void> {
  return enqueue(() => cancelByPrefix(REMINDER_ID_PREFIX));
}

async function ensureChannel() {
  await notifee.createChannel({ id: CHANNEL_ID, name: 'Nhắc lịch trình', importance: AndroidImportance.HIGH });
}

/** Xin quyền gửi thông báo (Android 13+, iOS). Trả false nếu người dùng từ chối. */
export async function requestReminderPermission(): Promise<boolean> {
  const settings = await notifee.requestPermission();
  return settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED;
}

/** Mức nhắc đang dùng cho chuyến, đọc từ thông báo đã hẹn; null nếu chưa bật. */
export async function currentLead(tripId: string): Promise<ReminderLead> {
  closedTrips.delete(tripId); // Mở lại được nghĩa là chuyến vẫn còn (ví dụ máy chủ từ chối lệnh xóa).
  const triggers = await notifee.getTriggerNotifications();
  const mine = triggers.find(t => t.notification.id?.startsWith(reminderPrefix(tripId)));
  const lead = Number(mine?.notification.data?.lead);
  return lead === 0 || lead === 15 || lead === 30 || lead === 60 ? lead : null;
}

/** Hẹn lại toàn bộ thông báo của chuyến cho khớp lịch hiện tại. */
export function syncReminders(
  tripId: string,
  activities: ReadonlyArray<Activity>,
  lead: ReminderLead,
  now = Date.now(),
): Promise<number> {
  return enqueue(async () => (closedTrips.has(tripId) ? 0 : schedule(tripId, activities, lead, now)));
}

async function schedule(
  tripId: string,
  activities: ReadonlyArray<Activity>,
  lead: ReminderLead,
  now: number,
): Promise<number> {
  const plan = planReminders(tripId, activities, lead, now);
  const wanted = new Set(plan.map(p => p.id));
  const existing = (await notifee.getTriggerNotificationIds()).filter(id => id.startsWith(reminderPrefix(tripId)));
  const stale = existing.filter(id => !wanted.has(id));
  if (stale.length > 0) {
    await notifee.cancelTriggerNotifications(stale);
  }
  if (plan.length === 0) {
    return 0;
  }
  await ensureChannel();
  for (const p of plan) {
    // Hẹn lại cùng id sẽ ghi đè, nên đổi giờ hoạt động thì giờ nhắc đổi theo.
    await notifee.createTriggerNotification(
      {
        id: p.id,
        title: p.title,
        body: p.body,
        data: { tripId, lead: String(lead) },
        android: { channelId: CHANNEL_ID, pressAction: { id: 'default' }, smallIcon: 'ic_launcher' },
      },
      { type: TriggerType.TIMESTAMP, timestamp: p.timestamp },
    );
  }
  return plan.length;
}
