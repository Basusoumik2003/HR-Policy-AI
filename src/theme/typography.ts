export const TYPOGRAPHY = {
  fontDisplay: "'Inter Tight', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  fontBody: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  fontNote: "'Caveat', cursive",
  fluidHeading: {
    hero: 'var(--text-heading-hero, clamp(1.75rem, 1.35rem + 1.8vw, 2.625rem))',
    display: 'var(--text-heading-display, clamp(1.625rem, 1.32rem + 1.3vw, 2.25rem))',
    h1: 'var(--text-heading-page, clamp(1.5rem, 1.25rem + 1vw, 2rem))',
    h2: 'var(--text-heading-xl, clamp(1.25rem, 1.1rem + 0.65vw, 1.5rem))',
    h3: 'var(--text-heading-lg, clamp(1.125rem, 1.02rem + 0.45vw, 1.375rem))',
    h4: 'var(--text-heading-sm, clamp(1rem, 0.95rem + 0.22vw, 1.125rem))',
    dialog: 'var(--text-heading-md, clamp(1.0625rem, 1rem + 0.3vw, 1.25rem))',
    kpi: 'var(--text-heading-kpi, clamp(1.5rem, 1.32rem + 0.75vw, 1.875rem))',
  },
} as const;
