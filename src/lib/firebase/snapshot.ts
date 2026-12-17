/** Đọc an toàn từ dữ liệu Firestore (dữ liệu có thể thiếu trường). */
export const str = (v: unknown, fallback = ''): string =>
  typeof v === 'string' ? v : fallback;
export const int = (v: unknown, fallback = 0): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.trunc(v) : fallback;
/** Mảng chuỗi; bỏ phần tử không phải chuỗi. */
export const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
export const bool = (v: unknown): boolean => v === true;
