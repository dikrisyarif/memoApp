// src/utils/theme.js

export const Colors = {
  // Brand
  primary:      '#1A56DB',
  primaryDark:  '#1040A8',
  primaryLight: '#EBF2FF',
  primaryMid:   '#3B82F6',

  // Neutrals
  white:    '#FFFFFF',
  bg:       '#F3F6FC',
  bgCard:   '#FFFFFF',
  border:   '#E2E8F0',
  borderFocus: '#1A56DB',

  // Text
  textPrimary:   '#0F172A',
  textSecondary: '#475569',
  textMuted:     '#94A3B8',
  textOnDark:    '#FFFFFF',

  // Semantic
  success:      '#059669',
  successLight: '#ECFDF5',
  warning:      '#D97706',
  warningLight: '#FFFBEB',
  danger:       '#DC2626',
  dangerLight:  '#FEF2F2',
  purple:       '#7C3AED',
  purpleLight:  '#F5F3FF',

  // Shadow base
  shadow: '#0F172A',
};

// Backward compat alias
export const C = {
  bg:       '#F3F6FC',
  white:    '#FFFFFF',
  primary:  '#1A56DB',
  primaryL: '#EBF2FF',
  border:   '#E2E8F0',
  text:     '#0F172A',
  sub:      '#475569',
  muted:    '#94A3B8',
  green:    '#059669',
  greenL:   '#ECFDF5',
  amber:    '#D97706',
  amberL:   '#FFFBEB',
  red:      '#DC2626',
  redL:     '#FEF2F2',
  purple:   '#7C3AED',
  purpleL:  '#F5F3FF',
};

export const statusColor = (s) => ({
  Approved:           '#059669',
  'In Progress':      '#D97706',
  Draft:              '#475569',
  Rejected:           '#DC2626',
  'On Hand':          '#7C3AED',
  Inbox:              '#1A56DB',
  Revised:            '#1A56DB',
  approved:           '#059669',
  pending:            '#D97706',
  rejected:           '#DC2626',
  'Send To Approval': '#1A56DB',
  'Final Approving':  '#059669',
  Menunggu:           '#D97706',
  'Belum giliran':    '#94A3B8',
}[s] || '#475569');

export const statusBg = (s) => ({
  Approved:           '#ECFDF5',
  'In Progress':      '#FFFBEB',
  Draft:              '#F1F5F9',
  Rejected:           '#FEF2F2',
  'On Hand':          '#F5F3FF',
  Inbox:              '#EBF2FF',
  Revised:            '#EBF2FF',
  approved:           '#ECFDF5',
  pending:            '#FFFBEB',
  rejected:           '#FEF2F2',
  'Send To Approval': '#EBF2FF',
  'Final Approving':  '#ECFDF5',
  Menunggu:           '#FFFBEB',
  'Belum giliran':    '#F1F5F9',
}[s] || '#F1F5F9');

export const Typography = {
  h1: { fontSize: 22, fontWeight: '700', color: '#0F172A', letterSpacing: -0.3 },
  h2: { fontSize: 18, fontWeight: '700', color: '#0F172A', letterSpacing: -0.2 },
  h3: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  h4: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
  body: { fontSize: 14, fontWeight: '400', color: '#0F172A', lineHeight: 22 },
  bodyBold: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  caption: { fontSize: 12, fontWeight: '400', color: '#475569' },
  captionBold: { fontSize: 12, fontWeight: '600', color: '#475569' },
  small: { fontSize: 11, fontWeight: '400', color: '#94A3B8' },
};

export const Spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
};

export const Radius = {
  sm: 6, md: 10, lg: 14, xl: 18, full: 999,
};

export const Shadow = {
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  blue: {
    shadowColor: '#1A56DB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
};