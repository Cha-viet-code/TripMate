import { coverKey } from '../../src/lib/coverKey';
import { colors, gradientStops, hueAt, hues, type Gradient } from '../../src/theme';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Mức AA của WCAG cho chữ thường. */
const AA = 4.5;

describe('Độ tương phản của bảng màu', () => {
  it.each(Object.entries(hues))('tông %s đọc được trên nền đậm, nền nhạt và nền trắng', (_name, h) => {
    expect(contrast(h.onSolid, h.solid)).toBeGreaterThanOrEqual(AA);
    expect(contrast(h.ink, h.soft)).toBeGreaterThanOrEqual(AA);
    expect(contrast(h.ink, colors.surface)).toBeGreaterThanOrEqual(AA);
  });

  it.each(Object.keys(gradientStops) as Gradient[])('chữ trên dải màu %s đọc được ở cả hai đầu', name => {
    const text = name === 'mango' ? hues.mango.onSolid : colors.onPrimary;
    gradientStops[name].forEach(stop => expect(contrast(text, stop)).toBeGreaterThanOrEqual(AA));
  });

  it.each([
    ['chữ chính', colors.text, colors.background],
    ['chữ phụ trên nền trang', colors.textMuted, colors.background],
    ['chữ phụ trên thẻ', colors.textMuted, colors.surface],
    ['liên kết', colors.primary, colors.background],
    ['nút phụ', colors.primary, colors.primaryTint],
    ['lỗi', colors.danger, colors.dangerSurface],
    ['cảnh báo', colors.warning, colors.warningSurface],
    ['thành công', colors.success, colors.successSurface],
  ])('%s', (_name, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(AA);
  });

  it('hai ngày liền nhau không trùng màu, kể cả khi xoay vòng', () => {
    for (let i = 0; i < 20; i++) {
      expect(hueAt(i)).not.toBe(hueAt(i + 1));
    }
  });
});

describe('Tranh bìa theo điểm đến', () => {
  it.each([
    ['Đà Nẵng', 'da_nang'],
    ['da lat, lam dong', 'da_lat'],
    ['Huế', 'hue'],
    ['Phú Quốc', 'bien'],
    ['Sa Pa', 'nui'],
    ['Hà Nội', 'thanh_pho'],
    ['Thuế Quan', 'thanh_pho'],
  ])('%s → %s', (destination, key) => {
    expect(coverKey(destination)).toBe(key);
  });
});
