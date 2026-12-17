const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Ngày dạng YYYY-MM-DD có thật trên lịch. */
export function isIsoDate(value: string): boolean {
  const m = ISO_DATE.exec(value);
  if (!m) {
    return false;
  }
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return (
    dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d
  );
}

/** Giờ dạng HH:mm, 00:00–23:59. */
export function isTime(value: string): boolean {
  return TIME.test(value);
}

function toUtc(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function fromUtc(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * U01: danh sách ngày YYYY-MM-DD gồm cả hai đầu.
 * Trả mảng rỗng khi dữ liệu sai hoặc end < start.
 */
export function enumerateDates(start: string, end: string): string[] {
  if (!isIsoDate(start) || !isIsoDate(end) || end < start) {
    return [];
  }
  const out: string[] = [];
  const cur = toUtc(start);
  const last = toUtc(end).getTime();
  // Giới hạn an toàn để tránh vòng lặp quá dài với dữ liệu bất thường.
  while (cur.getTime() <= last && out.length < 366) {
    out.push(fromUtc(cur));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return out;
}

/** Ngày hôm nay theo múi giờ Việt Nam (UTC+7), dạng YYYY-MM-DD. */
export function todayInVietnam(now: Date = new Date()): string {
  const vn = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return fromUtc(vn);
}

/** "10/10/2026" → "2026-10-10"; trả null nếu không hợp lệ. */
export function parseDisplayDate(value: string): string | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value.trim());
  if (!m) {
    return null;
  }
  const iso = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return isIsoDate(iso) ? iso : null;
}

const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const;

/** "2026-10-10" → "T7" (thứ trong tuần, viết tắt tiếng Việt). Trả "" nếu sai định dạng. */
export function weekdayShort(iso: string): string {
  return isIsoDate(iso) ? WEEKDAYS[toUtc(iso).getUTCDay()] : '';
}

/** "2026-10-10" → Date lúc 12:00 giờ máy (giữa ngày để tránh lệch múi giờ khi đưa vào bộ chọn ngày). */
export function localDateFromIso(iso: string): Date | null {
  if (!isIsoDate(iso)) {
    return null;
  }
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

/** Date (giờ máy) → "2026-10-10". */
export function isoFromLocalDate(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Date (giờ máy) → "08:30". */
export function timeFromLocalDate(dt: Date): string {
  return `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
}

/** "08:30" → Date hôm nay lúc 08:30 giờ máy; giờ sai thì dùng `fallback` (mặc định 08:00). */
export function localDateFromTime(time: string, fallback = '08:00'): Date {
  const [h, m] = (isTime(time) ? time : fallback).split(':').map(Number);
  const dt = new Date();
  dt.setHours(h, m, 0, 0);
  return dt;
}

/** "2026-10-10" + 3 → "2026-10-13". */
export function addDays(iso: string, days: number): string {
  const dt = toUtc(iso);
  dt.setUTCDate(dt.getUTCDate() + days);
  return fromUtc(dt);
}
