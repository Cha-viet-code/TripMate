import type { PackingGroup } from '../types/domain';

export const PACKING_GROUP_LABELS: Record<PackingGroup, string> = {
  giay_to: 'Giấy tờ',
  quan_ao: 'Quần áo',
  ve_sinh: 'Vệ sinh cá nhân',
  dien_tu: 'Đồ điện tử',
  suc_khoe: 'Sức khỏe',
  khac: 'Khác',
};

export interface PackingSuggestion {
  title: string;
  group: PackingGroup;
}

export type TripKind = 'bien' | 'nui' | 'thanh_pho';

/** Bỏ dấu tiếng Việt và viết thường để so khớp tên địa điểm. */
export function foldVietnamese(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const BEACH = ['da nang', 'nha trang', 'phu quoc', 'quy nhon', 'vung tau', 'hoi an', 'con dao', 'ha long', 'mui ne',
  'phan thiet', 'cat ba', 'sam son', 'cua lo', 'ly son', 'bien', 'dao', 'phu yen', 'ho tram'];
const MOUNTAIN = ['sa pa', 'sapa', 'da lat', 'ha giang', 'moc chau', 'tam dao', 'mu cang chai', 'cao bang', 'ta xua',
  'bac ha', 'y ty', 'nui', 'fansipan', 'lang son', 'mang den', 'pu luong'];

/** Đoán kiểu chuyến từ tên điểm đến (biển, núi hay thành phố). */
export function tripKind(destination: string): TripKind {
  const d = foldVietnamese(destination);
  if (MOUNTAIN.some(k => d.includes(k))) {
    return 'nui';
  }
  if (BEACH.some(k => d.includes(k))) {
    return 'bien';
  }
  return 'thanh_pho';
}

/**
 * Gợi ý đồ cần mang theo điểm đến và số ngày.
 * Số bộ quần áo theo số ngày (tối đa 7, đi dài hơn thì giặt giữa chuyến).
 */
export function suggestPacking(destination: string, days: number): PackingSuggestion[] {
  const n = Math.max(1, Math.min(7, Math.round(days)));
  const kind = tripKind(destination);
  const items: PackingSuggestion[] = [
    { title: 'CCCD / hộ chiếu', group: 'giay_to' },
    { title: 'Vé xe / vé máy bay', group: 'giay_to' },
    { title: 'Xác nhận đặt phòng', group: 'giay_to' },
    { title: 'Tiền mặt và thẻ ngân hàng', group: 'giay_to' },
    { title: `Áo × ${n}`, group: 'quan_ao' },
    { title: `Quần × ${Math.max(1, Math.ceil(n / 2))}`, group: 'quan_ao' },
    { title: `Đồ lót × ${n}`, group: 'quan_ao' },
    { title: 'Đồ ngủ', group: 'quan_ao' },
    { title: 'Bàn chải, kem đánh răng', group: 've_sinh' },
    { title: 'Sữa tắm, dầu gội', group: 've_sinh' },
    { title: 'Khăn tắm', group: 've_sinh' },
    { title: 'Điện thoại và sạc', group: 'dien_tu' },
    { title: 'Sạc dự phòng', group: 'dien_tu' },
    { title: 'Thuốc cá nhân', group: 'suc_khoe' },
    { title: 'Khẩu trang', group: 'suc_khoe' },
  ];
  if (n >= 3) {
    items.push({ title: 'Túi đựng đồ bẩn', group: 'khac' });
  }
  if (n >= 5) {
    items.push({ title: 'Bột giặt gói nhỏ', group: 've_sinh' });
  }
  if (kind === 'bien') {
    items.push(
      { title: 'Đồ bơi', group: 'quan_ao' },
      { title: 'Dép đi biển', group: 'quan_ao' },
      { title: 'Mũ rộng vành', group: 'quan_ao' },
      { title: 'Kem chống nắng', group: 'suc_khoe' },
      { title: 'Kính râm', group: 'khac' },
      { title: 'Túi chống nước cho điện thoại', group: 'dien_tu' },
    );
  } else if (kind === 'nui') {
    items.push(
      { title: 'Áo khoác ấm', group: 'quan_ao' },
      { title: 'Khăn quàng, găng tay', group: 'quan_ao' },
      { title: 'Giày đi bộ / leo núi', group: 'quan_ao' },
      { title: 'Áo mưa', group: 'khac' },
      { title: 'Kem dưỡng ẩm, son dưỡng', group: 've_sinh' },
      { title: 'Thuốc chống say xe', group: 'suc_khoe' },
    );
  } else {
    items.push(
      { title: 'Giày đi bộ thoải mái', group: 'quan_ao' },
      { title: 'Ô / áo mưa', group: 'khac' },
      { title: 'Balo nhỏ đi dạo', group: 'khac' },
    );
  }
  return items;
}

/** Gợi ý chưa có trong danh sách (so khớp không dấu, không phân biệt hoa thường). */
export function missingSuggestions(
  suggestions: ReadonlyArray<PackingSuggestion>,
  existingTitles: ReadonlyArray<string>,
): PackingSuggestion[] {
  const have = new Set(existingTitles.map(t => foldVietnamese(t.trim())));
  return suggestions.filter(s => !have.has(foldVietnamese(s.title)));
}
