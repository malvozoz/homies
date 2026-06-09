export const colors = {
  background: '#0A0A0A',
  surface: '#0F0F0F',
  surfaceElevated: '#141414',
  cream: '#F5F0E8',
  creamMuted: 'rgba(245,240,232,0.55)',
  creamDim: 'rgba(245,240,232,0.35)',
  border: 'rgba(245,240,232,0.1)',
  blue: '#2F41DD',
  tang: '#FF600E',
  lemon: '#E9CE2C',
  aqua: '#66D7D1',
  mag: '#CC415E',
  blush: '#F3CFC6',
} as const;

export const featureColors = {
  meals: colors.blue,
  favors: colors.lemon,
  calendar: colors.tang,
  expenses: colors.aqua,
} as const;

export const fonts = {
  display: 'Syne_700Bold',
  displayExtra: 'Syne_800ExtraBold',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyLight: 'DMSans_300Light',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;
