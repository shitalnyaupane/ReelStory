export const typography = {
  fonts: {
    display: '"Cormorant Garamond", Georgia, serif',
    body: '"Inter", system-ui, -apple-system, sans-serif',
    mono: '"Space Mono", "JetBrains Mono", monospace',
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  roles: {
    hero: {
      fontFamily: '"Cormorant Garamond", Georgia, serif',
      fontWeight: '500',
      fontSize: 'clamp(46px, 6.4vw, 84px)',
      lineHeight: '0.96',
      letterSpacing: '-0.02em',
    },
    heading: {
      fontFamily: '"Cormorant Garamond", Georgia, serif',
      fontWeight: '500',
      fontSize: '32px',
      lineHeight: '1.15',
    },
    cardTitle: {
      fontFamily: '"Cormorant Garamond", Georgia, serif',
      fontWeight: '600',
      fontSize: '26px',
      lineHeight: '1.2',
    },
    body: {
      fontFamily: '"Inter", system-ui, sans-serif',
      fontWeight: '400',
      fontSize: '15px',
      lineHeight: '1.5',
    },
    label: {
      fontFamily: '"Inter", system-ui, sans-serif',
      fontWeight: '600',
      fontSize: '13px',
      lineHeight: '1.4',
    },
    eyebrow: {
      fontFamily: '"Inter", system-ui, sans-serif',
      fontWeight: '500',
      fontSize: '12px',
      lineHeight: '1.4',
      textTransform: 'uppercase',
      letterSpacing: '0.22em',
    },
    storyMeta: {
      fontFamily: '"Inter", system-ui, sans-serif',
      fontWeight: '400',
      fontSize: '11px',
      letterSpacing: '0.2em',
      textTransform: 'uppercase',
    },
  },
} as const;
