/** U05: 1200000 → "1.200.000 ₫" (dấu chấm phân cách nghìn, không số lẻ). */
export function formatVnd(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const digits = String(Math.abs(Math.trunc(amount)));
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${grouped} ₫`;
}

/** U05: "2026-10-10" → "10/10/2026". Giữ nguyên chuỗi nếu sai định dạng. */
export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

/** "10/10/2026 – 13/10/2026" (một ngày thì chỉ in một lần). */
export function formatDateRange(start: string, end: string): string {
  return start === end
    ? formatDate(start)
    : `${formatDate(start)} – ${formatDate(end)}`;
}
