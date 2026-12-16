import type { Activity } from '../types/domain';

export interface DayProgress {
  done: number;
  total: number;
}

/** U03: { done, total } cho một ngày. total = 0 khi chưa có hoạt động. */
export function dayProgress(
  list: ReadonlyArray<Pick<Activity, 'date' | 'isDone'>>,
  date: string,
): DayProgress {
  const ofDay = list.filter(a => a.date === date);
  return { done: ofDay.filter(a => a.isDone).length, total: ofDay.length };
}
