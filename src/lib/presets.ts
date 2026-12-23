import type { ExpenseCategory } from '../types/domain';

/**
 * Các lựa chọn soạn sẵn để người dùng bấm chọn thay vì gõ tay.
 * Người dùng vẫn có thể gõ giá trị khác vào ô nhập bên dưới.
 */

export const POPULAR_DESTINATIONS = [
  'Đà Nẵng',
  'Hội An',
  'Hà Nội',
  'TP. Hồ Chí Minh',
  'Đà Lạt',
  'Nha Trang',
  'Phú Quốc',
  'Sa Pa',
  'Hạ Long',
  'Huế',
  'Quy Nhơn',
  'Ninh Bình',
] as const;

/** Thẻ "Gợi ý điểm đến" ở đầu danh sách chuyến. */
export const FEATURED_DESTINATIONS = [
  { name: 'Đà Nẵng', blurb: 'Biển Mỹ Khê, cầu Rồng' },
  { name: 'Đà Lạt', blurb: 'Đồi thông, se lạnh' },
  { name: 'Hà Nội', blurb: 'Phố cổ, món ngon' },
  { name: 'Phú Quốc', blurb: 'Đảo ngọc, hoàng hôn' },
  { name: 'Sa Pa', blurb: 'Ruộng bậc thang' },
  { name: 'Huế', blurb: 'Cố đô bên sông Hương' },
] as const satisfies ReadonlyArray<{ name: (typeof POPULAR_DESTINATIONS)[number]; blurb: string }>;

/** Số ngày thường gặp để tính nhanh ngày kết thúc từ ngày bắt đầu. */
export const TRIP_LENGTHS = [1, 2, 3, 4, 5, 7] as const;

export const BUDGET_PRESETS_VND = [2_000_000, 5_000_000, 10_000_000, 20_000_000, 50_000_000] as const;

export const AMOUNT_PRESETS_VND = [50_000, 100_000, 200_000, 500_000, 1_000_000, 2_000_000] as const;

/** Giờ hay dùng trong lịch trình, kèm buổi để dễ nhìn. */
export const TIME_PRESETS = [
  { value: '07:00', label: 'Sáng 07:00' },
  { value: '09:00', label: '09:00' },
  { value: '12:00', label: 'Trưa 12:00' },
  { value: '14:00', label: 'Chiều 14:00' },
  { value: '17:00', label: '17:00' },
  { value: '19:00', label: 'Tối 19:00' },
] as const;

export const ACTIVITY_TITLE_PRESETS = [
  'Ăn sáng',
  'Ăn trưa',
  'Ăn tối',
  'Tham quan',
  'Cà phê',
  'Check-in khách sạn',
  'Trả phòng',
  'Di chuyển',
  'Mua sắm',
  'Tắm biển',
  'Nghỉ ngơi',
] as const;

export const EXPENSE_TITLE_PRESETS: Record<ExpenseCategory, readonly string[]> = {
  an_uong: ['Ăn sáng', 'Ăn trưa', 'Ăn tối', 'Cà phê', 'Đồ ăn vặt'],
  di_chuyen: ['Taxi', 'Grab', 'Vé máy bay', 'Vé xe khách', 'Thuê xe máy', 'Xăng'],
  luu_tru: ['Khách sạn', 'Homestay', 'Resort'],
  tham_quan: ['Vé tham quan', 'Tour', 'Hướng dẫn viên'],
  khac: ['Quà lưu niệm', 'Mua sắm', 'SIM / 4G', 'Thuốc men'],
};

/** 2000000 → "2 tr", 500000 → "500k": nhãn ngắn cho chip số tiền. */
export function shortVnd(amount: number): string {
  if (amount >= 1_000_000) {
    const tr = amount / 1_000_000;
    return `${Number.isInteger(tr) ? tr : tr.toFixed(1).replace('.', ',')} tr`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)}k`;
  }
  return String(amount);
}
