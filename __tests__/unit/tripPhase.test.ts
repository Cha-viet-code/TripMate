import { sortByPhase, tripPhase, tripPhaseLabel } from '../../src/lib/tripPhase';

const trip = { startDate: '2026-10-10', endDate: '2026-10-13' };

describe('tripPhase', () => {
  it('tính cả ngày đầu và ngày cuối là đang diễn ra', () => {
    expect(tripPhase(trip, '2026-10-09')).toBe('upcoming');
    expect(tripPhase(trip, '2026-10-10')).toBe('ongoing');
    expect(tripPhase(trip, '2026-10-13')).toBe('ongoing');
    expect(tripPhase(trip, '2026-10-14')).toBe('past');
  });

  it('đếm ngược số ngày còn lại', () => {
    expect(tripPhaseLabel(trip, '2026-10-05')).toBe('Còn 5 ngày');
    expect(tripPhaseLabel(trip, '2026-10-09')).toBe('Ngày mai');
    expect(tripPhaseLabel(trip, '2026-10-11')).toBe('Đang diễn ra');
    expect(tripPhaseLabel(trip, '2026-11-01')).toBe('Đã kết thúc');
    expect(tripPhaseLabel(trip, '2024-01-01')).toBe('Còn hơn 1 năm');
  });

  it('đưa chuyến đã xong xuống cuối, không đổi mảng gốc', () => {
    const old = { startDate: '2026-01-01', endDate: '2026-01-02' };
    const older = { startDate: '2025-01-01', endDate: '2025-01-02' };
    const later = { startDate: '2026-12-01', endDate: '2026-12-02' };
    const input = [older, old, trip, later];
    expect(sortByPhase(input, '2026-10-01')).toEqual([trip, later, old, older]);
    expect(input[0]).toBe(older);
  });
});
