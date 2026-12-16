export const colors = {
  primary: '#1A5C6B',
  onPrimary: '#FFFFFF',
  surface: '#F1F6F9',
  background: '#FFFFFF',
  text: '#233143',
  textMuted: '#55657A',
  border: '#C9D6DF',
  danger: '#B3261E',
  dangerSurface: '#FBEAEA',
  success: '#1E6B3A',
  warningSurface: '#FFF4D6',
} as const;

/** Lưới 8: mọi khoảng cách là bội số của 8. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const fontSize = {
  caption: 13,
  body: 16,
  subtitle: 18,
  title: 24,
} as const;

/** Vùng chạm tối thiểu khoảng 48. */
export const touchTarget = 48;
