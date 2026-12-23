import { enumerateDates } from './dates';

export type TripPhase = 'upcoming' | 'ongoing' | 'past';

/** Chuyến sắp tới, đang đi hay đã xong so với hôm nay (YYYY-MM-DD). */
export function tripPhase(trip: { startDate: string; endDate: string }, today: string): TripPhase {
  if (today > trip.endDate) {
    return 'past';
  }
  return today < trip.startDate ? 'upcoming' : 'ongoing';
}

/** Nhãn ngắn trên thẻ chuyến: "Còn 5 ngày", "Đang diễn ra", "Đã kết thúc". */
export function tripPhaseLabel(trip: { startDate: string; endDate: string }, today: string): string {
  const phase = tripPhase(trip, today);
  if (phase === 'past') {
    return 'Đã kết thúc';
  }
  if (phase === 'ongoing') {
    return 'Đang diễn ra';
  }
  // enumerateDates tính cả hai đầu và dừng ở 366 ngày.
  const days = enumerateDates(today, trip.startDate).length - 1;
  return days >= 365 ? 'Còn hơn 1 năm' : days === 1 ? 'Ngày mai' : `Còn ${days} ngày`;
}

/** Chuyến đang đi và sắp tới trước (gần nhất đầu tiên), chuyến đã xong xuống cuối (mới nhất trước). */
export function sortByPhase<T extends { startDate: string; endDate: string }>(trips: ReadonlyArray<T>, today: string): T[] {
  const past = trips.filter(t => tripPhase(t, today) === 'past');
  const active = trips.filter(t => tripPhase(t, today) !== 'past');
  return [
    ...active.sort((a, b) => a.startDate.localeCompare(b.startDate)),
    ...past.sort((a, b) => b.startDate.localeCompare(a.startDate)),
  ];
}
