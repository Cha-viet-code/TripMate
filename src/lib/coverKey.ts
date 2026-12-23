import { foldVietnamese, tripKind, type TripKind } from './packing';

export type CoverKey = TripKind | 'da_nang' | 'da_lat' | 'hue';

/** Chọn tranh bìa theo tên điểm đến người dùng gõ (có dấu hay không đều được). */
export function coverKey(destination: string): CoverKey {
  const d = foldVietnamese(destination);
  if (/\bda nang\b/.test(d)) {
    return 'da_nang';
  }
  if (/\bda lat\b/.test(d)) {
    return 'da_lat';
  }
  // "Huế" là từ trọn vẹn, để không nhầm với tên khác có chứa "hue".
  return /\bhue\b/.test(d) ? 'hue' : tripKind(destination);
}
