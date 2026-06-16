export const colors = {
  // Backgrounds
  bg: '#0a0a0a',
  bgSecondary: '#111111',
  surface: 'rgba(255,255,255,0.05)',
  surfaceHover: 'rgba(255,255,255,0.08)',

  // Glass Effect
  glass: 'rgba(255,255,255,0.08)',
  glassBorder: 'rgba(255,255,255,0.15)',
  glassDark: 'rgba(0,0,0,0.3)',

  // Accent
  cyan: '#00D4FF',
  purple: '#7B2FBE',
  cyanDim: 'rgba(0,212,255,0.15)',
  cyanBorder: 'rgba(0,212,255,0.4)',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#AAAAAA',
  textMuted: '#666666',
  textAccent: '#00D4FF',

  // Badges
  badgeNew: 'rgba(0,150,136,0.85)',
  badgeTrending: 'rgba(255,87,34,0.85)',
  badgeCategory: 'rgba(0,150,136,0.6)',

  // Buttons
  geminiBtn: 'rgba(0,212,255,0.1)',
  chatgptBtn: 'rgba(0,200,83,0.1)',

  // Tags
  tagBg: 'rgba(255,255,255,0.08)',
  tagBorder: 'rgba(255,255,255,0.2)',

  // Bottom Nav
  navBg: 'rgba(10,10,10,0.9)',
  navBorder: 'rgba(255,255,255,0.1)',
  navActive: '#00D4FF',
  navInactive: '#555555',
};

export const gradients = {
  primary: ['#00D4FF', '#7B2FBE'],
  card: ['transparent', 'rgba(0,0,0,0.8)'],
  splash: ['#0a0a0a', '#0d1117', '#0a0a0a'],
};

export const glass = {
  // Main Glass Card
  card: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20,
  },
  // Prompt Box
  promptBox: {
    backgroundColor: 'rgba(0,212,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(0,212,255,0.4)',
    borderRadius: 16,
  },
  // Nav Bar
  navBar: {
    backgroundColor: 'rgba(10,10,10,0.85)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  // Header
  header: {
    backgroundColor: 'rgba(10,10,10,0.8)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
};

export const typography = {
  // Font Sizes
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,

  // Font Weights
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  heavy: '800' as const,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};

export const categories = [
  { id: 'all',       label: 'All',       icon: '🌟' },
  { id: 'trending',  label: 'Trending',  icon: '🔥' },
  { id: 'image',     label: 'Image',     icon: '🖼️' },
  { id: 'video',     label: 'Video',     icon: '🎬' },
  { id: 'prof-dp',   label: 'Prof DP',   icon: '👤' },
  { id: 'cinematic', label: 'Cinematic', icon: '🎥' },
  { id: 'logo',      label: 'Logo',      icon: '✨' },
  { id: 'eid',       label: 'Eid',       icon: '🌙' },
  { id: 'sports',    label: 'Sports',    icon: '⚽' },
  { id: 'prof-i',    label: 'Prof-I',    icon: '💼' },
];

export default {
  colors,
  gradients,
  glass,
  typography,
  spacing,
  radius,
  categories,
};