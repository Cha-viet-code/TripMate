/**
 * Hằng số giao diện duy nhất của app. Chỉ dùng giá trị từ đây.
 *
 * Phong cách "hoàng hôn nhiệt đới":
 * - teal là màu cấu trúc: liên kết, tab, lựa chọn đang bật.
 * - gradients.sunset (cam → hồng) dành cho hành động chính.
 * - hues là bảy tông màu mang nghĩa: mỗi ngày, danh mục chi, nhóm đồ, thành viên một tông.
 * Các cặp chữ/nền được kiểm độ tương phản trong __tests__/unit/theme.test.ts.
 */
export const colors = {
  /** Màu đậm nhất: tiêu đề, chữ trên nền màu sáng. */
  ink: '#0E2E33',
  primary: '#00796F',
  onPrimary: '#FFFFFF',
  accent: '#FFB81C',
  primaryContainer: '#BFF0E4',
  /** Nền rất nhạt cho ô thông tin, đường ray thanh tiến độ. */
  primarySoft: '#E0F7F0',
  /** Lớp phủ trên ảnh cho nút tròn. */
  scrim: 'rgba(20, 10, 40, 0.42)',
  /** Nền mờ sau hộp thoại. */
  backdrop: 'rgba(14, 46, 51, 0.6)',
  /** Nền nút phụ. */
  primaryTint: '#D8F6ED',
  /** Chữ phụ trên ảnh và nền đậm. */
  onDarkMuted: '#FFE9DC',
  /** Đỉnh trời của ảnh đầu trang, dùng cho dải sau thanh trạng thái. */
  heroTop: '#43206A',

  background: '#F0FBF7',
  /** Nền thẻ. */
  surface: '#FFFFFF',
  text: '#0E2E33',
  textMuted: '#4C686B',
  border: '#CBE5DD',

  danger: '#B3122B',
  dangerSurface: '#FFE3E6',
  success: '#1B7A3A',
  successSurface: '#DAF5DF',
  warning: '#7A4B00',
  warningSurface: '#FFF0C7',
} as const;

export interface HueColors {
  /** Nền đậm (vòng icon, ngày đang chọn, thanh biểu đồ). */
  solid: string;
  onSolid: string;
  /** Nền nhạt (chip, ô số liệu). */
  soft: string;
  /** Chữ trên `soft` hoặc trên nền trắng. */
  ink: string;
}

export const hues = {
  teal: { solid: '#00796F', onSolid: '#FFFFFF', soft: '#D3F5EA', ink: '#005E56' },
  coral: { solid: '#D0460F', onSolid: '#FFFFFF', soft: '#FFE4D6', ink: '#9C3205' },
  mango: { solid: '#FFB81C', onSolid: '#3D2600', soft: '#FFF0C7', ink: '#7A4B00' },
  sky: { solid: '#0A74BC', onSolid: '#FFFFFF', soft: '#DAF0FF', ink: '#07588C' },
  violet: { solid: '#7443DB', onSolid: '#FFFFFF', soft: '#ECE4FF', ink: '#5A2EB8' },
  leaf: { solid: '#1E7F3C', onSolid: '#FFFFFF', soft: '#DDF6E1', ink: '#1A6B33' },
  pink: { solid: '#CC2475', onSolid: '#FFFFFF', soft: '#FFE0EE', ink: '#A01560' },
} as const satisfies Record<string, HueColors>;

export type Hue = keyof typeof hues;

/** Thứ tự xoay vòng: hai tông cạnh nhau luôn khác hẳn nhau. */
const HUE_CYCLE: readonly Hue[] = ['coral', 'sky', 'mango', 'violet', 'leaf', 'pink', 'teal'];

/** Tông màu theo thứ tự (ngày thứ mấy, thành viên thứ mấy…). */
export const hueAt = (index: number): HueColors => hues[HUE_CYCLE[Math.max(0, index) % HUE_CYCLE.length]];

/** Hai đầu của mỗi dải màu; chữ đặt trên phải đọc được ở cả hai đầu. */
export const gradientStops = {
  sunset: ['#D0460F', '#CC2475'],
  lagoon: ['#00796F', '#0A6CB0'],
  orchid: ['#5B35C4', '#B3266B'],
  mango: ['#FFC93C', '#FFA62B'],
  crimson: ['#B3122B', '#8E1A5C'],
} as const;

export type Gradient = keyof typeof gradientStops;

/** Nền chuyển màu; `backgroundColor` là màu dự phòng. */
export const gradient = (name: Gradient) => ({
  backgroundColor: gradientStops[name][0],
  backgroundImage: `linear-gradient(110deg, ${gradientStops[name][0]}, ${gradientStops[name][1]})`,
});

/** Lưới 8, lưới phụ 4. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 16, // ô nhập, khung trạng thái
  lg: 24, // thẻ
  xl: 32, // hộp thoại, khối đầu trang
  full: 999, // nút, chip, thanh tab
} as const;

export const fontSize = {
  caption: 13,
  small: 14,
  body: 16,
  subtitle: 18,
  title: 22,
  display: 30,
} as const;

/** Vùng chạm tối thiểu khoảng 48. */
export const touchTarget = 48;

export const size = {
  input: 52,
  fab: 56,
} as const;

/** Đổ bóng nhẹ cho thẻ (iOS dùng shadow, Android dùng elevation). */
export const shadow = {
  card: {
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  raised: {
    shadowColor: colors.ink,
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
} as const;

/** Nhãn nhỏ in hoa, giãn chữ, đặt phía trên tiêu đề khối. */
export const eyebrow = {
  fontSize: 12,
  fontWeight: '700',
  letterSpacing: 1.2,
  textTransform: 'uppercase',
  color: colors.primary,
} as const;
