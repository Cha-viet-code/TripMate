import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import { TripCard } from '../../src/components/TripCard';
import { ExpensesScreen } from '../../src/features/expenses/ExpensesScreen';
import { TripDetailContext, type TripDetailValue } from '../../src/features/trips/TripDetailContext';
import type { Trip } from '../../src/types/domain';

// Màn hình chỉ gọi repository; ở unit test không cần Firebase thật.
jest.mock('../../src/features/expenses/expenseRepository', () => ({}));

const trip: Trip = {
  id: 'danang2026',
  title: 'Đà Nẵng 2026',
  destination: 'Đà Nẵng',
  startDate: '2026-10-10',
  endDate: '2026-10-13',
  travelerCount: 2,
  budgetVnd: 6_000_000,
  members: [],
  status: 'active',
  pending: false,
};

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(Text).map(t => [t.props.children].flat().join(''));

function renderExpenses(budgetVnd: number) {
  const value: TripDetailValue = {
    trip: { ...trip, budgetVnd },
    activities: [],
    activitiesError: null,
    expenses: [
      { id: 'e1', title: 'Ăn sáng', category: 'an_uong', amountVnd: 120_000, spentDate: '2026-10-10', paidBy: '', splitAmong: [], pending: false },
      { id: 'e2', title: 'Khách sạn', category: 'luu_tru', amountVnd: 1_200_000, spentDate: '2026-10-10', paidBy: '', splitAmong: [], pending: true },
      { id: 'e3', title: 'Di chuyển', category: 'di_chuyen', amountVnd: 80_000, spentDate: '2026-10-10', paidBy: '', splitAmong: [], pending: false },
    ],
    expensesError: null,
    fromCache: false,
    markLeaving: () => {},
  };
  const navigation = { navigate: jest.fn() };
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(
      <TripDetailContext.Provider value={value}>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <ExpensesScreen navigation={navigation as any} route={{ key: 'k', name: 'Expenses', params: { tripId: trip.id } }} />
      </TripDetailContext.Provider>,
    );
  });
  return r;
}

describe('Hiển thị', () => {
  it('TripCard hiện khoảng ngày, số ngày, số người và ngân sách', () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(<TripCard trip={trip} onPress={() => {}} />);
    });
    expect(texts(r)).toEqual(expect.arrayContaining([
      'Đà Nẵng 2026',
      '10/10/2026 – 13/10/2026 · 4 ngày',
      '2 người',
      'Ngân sách 6.000.000 ₫',
    ]));
  });

  it('M08: dữ liệu mẫu còn 4.600.000 ₫ và có nhãn Đang đồng bộ', () => {
    const t = texts(renderExpenses(6_000_000));
    expect(t).toEqual(expect.arrayContaining(['Đã chi', '1.400.000 ₫', 'Còn lại', '4.600.000 ₫', 'Đang đồng bộ']));
  });

  it('M08: vượt ngân sách hiển thị số tiền vượt bằng chữ', () => {
    const t = texts(renderExpenses(1_000_000));
    expect(t).toEqual(expect.arrayContaining(['Vượt ngân sách', '400.000 ₫']));
    expect(t).not.toContain('Còn lại');
  });

  it('M08: chưa đặt ngân sách thì không báo vượt', () => {
    const t = texts(renderExpenses(0));
    expect(t).toEqual(expect.arrayContaining(['Đã chi', '1.400.000 ₫']));
    expect(t).not.toContain('Vượt ngân sách');
    expect(t).not.toContain('Còn lại');
  });
});
