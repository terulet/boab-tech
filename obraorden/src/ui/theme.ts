/**
 * Sistema visual de ObraOrden: fondo claro, grafito como color principal,
 * un azul de acción claramente distinguible y el rojo reservado para lo
 * crítico y lo destructivo.
 */

import type { IssuePriority, IssueStatus } from '@/domain/types';

export const colors = {
  background: '#F5F6F8',
  surface: '#FFFFFF',
  surfaceMuted: '#EDEFF3',
  border: '#D9DEE7',
  borderStrong: '#B9C1CE',

  text: '#1D2430',
  textMuted: '#5B6572',
  textInverse: '#FFFFFF',

  primary: '#1D2430',
  action: '#1F5FA9',
  actionSoft: '#E8F0FA',

  success: '#1E7B4F',
  successSoft: '#E6F4EC',
  warning: '#B25E00',
  warningSoft: '#FDF2E4',
  danger: '#B3261E',
  dangerSoft: '#FBEAE9',

  overlay: 'rgba(15, 20, 28, 0.55)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

/** Altura mínima táctil recomendada por las guías de accesibilidad de iOS. */
export const HIT_SIZE = 44;

export const typography = {
  title: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.4 },
  heading: { fontSize: 20, fontWeight: '700' as const, letterSpacing: -0.2 },
  subheading: { fontSize: 17, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  label: { fontSize: 13, fontWeight: '600' as const, letterSpacing: 0.4 },
  caption: { fontSize: 13, fontWeight: '400' as const },
  micro: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.6 },
} as const;

export const shadow = {
  card: {
    shadowColor: '#0F141C',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;

export const priorityColor: Record<IssuePriority, { text: string; background: string }> = {
  low: { text: colors.textMuted, background: colors.surfaceMuted },
  medium: { text: colors.action, background: colors.actionSoft },
  high: { text: colors.warning, background: colors.warningSoft },
  critical: { text: colors.danger, background: colors.dangerSoft },
};

export const statusColor: Record<IssueStatus, { text: string; background: string }> = {
  open: { text: colors.warning, background: colors.warningSoft },
  in_progress: { text: colors.action, background: colors.actionSoft },
  resolved: { text: colors.success, background: colors.successSoft },
  dismissed: { text: colors.textMuted, background: colors.surfaceMuted },
};
