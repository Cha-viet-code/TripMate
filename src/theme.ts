/**
 * Hằng số giao diện duy nhất của app. Chỉ dùng giá trị từ đây.
 *
 * Bảng màu (Color Hunt 1B365D · 005A9C · 60C1E5 · A0E0EF):
 * - navy    #1B365D: thanh đầu, tiêu đề, chữ chính.
 * - primary #005A9C: nút chính, liên kết, tab đang chọn.
 * - sky     #60C1E5: điểm nhấn trang trí (thanh tiến độ, chấm ngày). Không dùng làm màu chữ trên nền trắng.
 * - mist    #A0E0EF: nền nhạt cho chip, nhãn, nút phụ.
 */
export const colors = {
  navy: '#1B365D',
  primary: '#005A9C',
  onPrimary: '#FFFFFF',
  accent: '#60C1E5',
  primaryContainer: '#A0E0EF',
  /** Nền rất nhạt pha từ mist, dùng cho chip chưa chọn, ô thông tin. */
  primarySoft: '#E6F6FB',
  /** Lớp phủ navy trên ảnh cho nút tròn và nhãn. */
  scrim: 'rgba(27, 54, 93, 0.55)',
  /** Nền nút phụ: đủ đậm để nổi trên cả thẻ trắng lẫn nền trang. */
  primaryTint: '#CDECF6',
  /** Chữ mờ trên nền navy. */
  onNavyMuted: '#B9D7EC',

  background: '#EAF5FA',
  /** Nền thẻ. */
  surface: '#FFFFFF',
  text: '#1B365D',
  textMuted: '#5B6E86',
  border: '#D5E4EE',

  danger: '#B3261E',
  dangerSurface: '#FCE9E7',
  success: '#1E7A4C',
  successSurface: '#DDF3E7',
  warning: '#8A5A00',
  warningSurface: '#FFF3D6',
} as const;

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
    shadowColor: colors.navy,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  raised: {
    shadowColor: colors.navy,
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
