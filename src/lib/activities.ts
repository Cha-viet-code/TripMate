import type { Activity } from '../types/domain';

type Sortable = Pick<Activity, 'id' | 'date' | 'startTime'>;

/** U02: sắp theo date, startTime, rồi id để thứ tự ổn định khi trùng giờ. */
export function sortActivities<T extends Sortable>(list: ReadonlyArray<T>): T[] {
  const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  return [...list].sort(
    (a, b) =>
      cmp(a.date, b.date) || cmp(a.startTime, b.startTime) || cmp(a.id, b.id),
  );
}

/** U06: hoạt động nằm ngoài khoảng ngày mới (dùng khi thu hẹp chuyến). */
export function activitiesOutsideRange<T extends Pick<Activity, 'date'>>(
  list: ReadonlyArray<T>,
  start: string,
  end: string,
): T[] {
  return list.filter(a => a.date < start || a.date > end);
}
