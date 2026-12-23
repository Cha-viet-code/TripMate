import {
  cancelAllReminders,
  cancelTripReminders,
  currentLead,
  syncReminders,
} from '../../src/features/reminders/reminderService';
import type { Activity } from '../../src/types/domain';

const mockScheduled = new Map<string, unknown>();

jest.mock('react-native-notify-kit', () => ({
  __esModule: true,
  default: {
    createChannel: () => Promise.resolve(),
    getTriggerNotificationIds: () => Promise.resolve([...mockScheduled.keys()]),
    getTriggerNotifications: () => Promise.resolve([...mockScheduled.values()].map(notification => ({ notification }))),
    cancelTriggerNotifications: (ids: string[]) => {
      ids.forEach(id => mockScheduled.delete(id));
      return Promise.resolve();
    },
    createTriggerNotification: (n: { id: string }) => {
      mockScheduled.set(n.id, n);
      return Promise.resolve();
    },
  },
  AndroidImportance: { HIGH: 4 },
  AuthorizationStatus: { AUTHORIZED: 1 },
  TriggerType: { TIMESTAMP: 0 },
}));

const NOW = Date.UTC(2026, 0, 1);
const activity = (id: string): Activity => ({
  id, date: '2026-10-10', startTime: '08:00', title: id, locationText: '', note: '', isDone: false, pending: false,
});
const ids = () => [...mockScheduled.keys()].sort();

describe('Hủy nhắc lịch', () => {
  beforeEach(() => mockScheduled.clear());

  it('xóa chuyến chỉ hủy thông báo của chuyến đó, kể cả lần hẹn đang dở', async () => {
    await syncReminders('t2', [activity('b')], 15, NOW);
    const inFlight = syncReminders('t1', [activity('a1'), activity('a2')], 15, NOW);
    await cancelTripReminders('t1');
    await inFlight;
    expect(ids()).toEqual(['act-t2-b']);
  });

  it('lần đồng bộ đến muộn không hẹn lại cho chuyến đã xóa', async () => {
    await cancelTripReminders('t3');
    expect(await syncReminders('t3', [activity('a')], 15, NOW)).toBe(0);
    expect(ids()).toEqual([]);
    // Chuyến mở lại được (lệnh xóa bị từ chối) thì hẹn bình thường.
    expect(await currentLead('t3')).toBeNull();
    expect(await syncReminders('t3', [activity('a')], 15, NOW)).toBe(1);
  });

  it('đăng xuất hủy nhắc lịch của mọi chuyến, giữ thông báo khác', async () => {
    mockScheduled.set('khac', {});
    await syncReminders('t4', [activity('a')], 15, NOW);
    await syncReminders('t5', [activity('b')], 15, NOW);
    await cancelAllReminders();
    expect(ids()).toEqual(['khac']);
  });
});
