/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Alert } from 'react-native';
import App from '../App';
import { cancelAllReminders } from '../src/features/reminders/reminderService';
import { runWrite } from '../src/lib/firebase/write';

// Unit test không có Firebase native: giả lập phiên chưa đăng nhập, các repository rỗng.
// Không có mock này, SafeAreaProvider chờ số đo từ native và không hiển thị gì bên trong.
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('../src/features/auth/authRepository', () => ({
  listenSession: (cb: (u: null) => void) => {
    cb(null);
    return () => {};
  },
}));
jest.mock('../src/features/trips/tripRepository', () => ({}));
jest.mock('../src/features/itinerary/activityRepository', () => ({}));
jest.mock('../src/features/expenses/expenseRepository', () => ({}));
jest.mock('../src/lib/firebase', () => ({}));
jest.mock('../src/features/packing/packingRepository', () => ({}));
jest.mock('../src/features/ai/aiPlaces', () => ({}));
jest.mock('../src/features/reminders/reminderService', () => ({
  cancelAllReminders: jest.fn(() => Promise.resolve()),
}));

// Lần chạy đầu Jest phải biên dịch cả thư viện điều hướng, có thể quá 5 giây mặc định.
jest.setTimeout(30_000);

test('chưa đăng nhập thì hiện màn đăng nhập', async () => {
  let app!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<App />);
  });
  expect(app.root.findAllByProps({ testID: 'login-submit' }).length).toBeGreaterThan(0);
  await ReactTestRenderer.act(async () => app.unmount());
});

test('không có phiên đăng nhập thì hủy mọi nhắc lịch', async () => {
  jest.mocked(cancelAllReminders).mockClear();
  let app!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<App />);
  });
  expect(cancelAllReminders).toHaveBeenCalledTimes(1);
  await ReactTestRenderer.act(async () => app.unmount());
});

test('báo cho người dùng khi bản ghi bị từ chối muộn', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let app!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<App />);
  });
  let reject!: (e: Error) => void;
  const write = new Promise((_, r) => {
    reject = r;
  });
  expect(await runWrite(write, 'x', 1)).toEqual({ ok: true, data: 'x' });
  expect(alert).not.toHaveBeenCalled();
  reject(new Error('từ chối'));
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(alert).toHaveBeenCalledWith('Thay đổi chưa được lưu', expect.any(String));
  await ReactTestRenderer.act(async () => app.unmount());
});
