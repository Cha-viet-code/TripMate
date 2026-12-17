/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

// Unit test không có Firebase native: giả lập phiên chưa đăng nhập, các repository rỗng.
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
jest.mock('../src/features/reminders/reminderService', () => ({}));

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
