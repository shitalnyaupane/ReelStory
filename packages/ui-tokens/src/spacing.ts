export const spacing = {
  scale: [4, 8, 12, 18, 24, 40, 56] as const,
  sectionGap: 56,
  cardPadding: 24,
  layout: {
    sidebarRailWidth: 76,
    contentMaxWidth: 1180,
    pagePaddingDesktop: 40,
    pagePaddingMobile: 20,
  },
  radius: {
    sm: 12,
    md: 18,
    lg: 22,
    pill: 999,
  },
  elevation: {
    level0: 'none',
    level1: '0 24px 40px -12px rgba(0, 0, 0, 0.7)',
    level2: '0 40px 80px -20px rgba(0, 0, 0, 0.65)',
    accentGlow: '0 10px 30px -8px var(--accent)',
  },
} as const;
