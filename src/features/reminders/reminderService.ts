import notifee, { AndroidImportance, AuthorizationStatus, TriggerType } from 'react-native-notify-kit';
import { planReminders, reminderPrefix, type ReminderLead } from '../../lib/reminders';
import type { Activity } from '../../types/domain';

/**
 * Thông báo nhắc lịch cục bộ (không cần máy chủ): hẹn giờ ngay trên máy.
 * Mức nhắc của mỗi chuyến được lưu trong dữ liệu của chính thông báo đã hẹn,
 * nên không cần thêm bộ nhớ riêng.
 */
const CHANNEL_ID = 'activity-reminders';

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
  const triggers = await notifee.getTriggerNotifications();
  const mine = triggers.find(t => t.notification.id?.startsWith(reminderPrefix(tripId)));
  const lead = Number(mine?.notification.data?.lead);
  return lead === 0 || lead === 15 || lead === 30 || lead === 60 ? lead : null;
}

/** Hẹn lại toàn bộ thông báo của chuyến cho khớp lịch hiện tại. */
export async function syncReminders(
  tripId: string,
  activities: ReadonlyArray<Activity>,
  lead: ReminderLead,
  now = Date.now(),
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
