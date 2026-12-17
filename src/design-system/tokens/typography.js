/**
 * Anchor Design System — Typography Tokens
 *
 * Single source of truth for font families, weights, and the type scale.
 */
import { Platform } from 'react-native';

// Load Outfit + Playfair Display on web
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const existing = document.getElementById('zenhabit-google-fonts');
  if (!existing) {
    const link = document.createElement('link');
    link.id = 'zenhabit-google-fonts';
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@1,600&display=swap';
    document.head.appendChild(link);
  }
}

export const FONT_FAMILY = {
  sans: Platform.select({
    ios: 'Outfit',
    android: 'Outfit',
    web: '"Outfit", -apple-system, BlinkMacSystemFont, sans-serif',
    default: 'Outfit',
  }),
  serifItalic: Platform.select({
    ios: 'Georgia',
    web: '"Playfair Display", Georgia, serif',
    default: 'serif',
  }),
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    web: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    default: 'monospace',
  }),
};

// Backward-compatible aliases
export const HELVETICA_FONT = FONT_FAMILY.sans;
export const SERIF_ITALIC_FONT = FONT_FAMILY.serifItalic;

export const FONT_WEIGHTS = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
};

export const TYPE_SCALE = {
  largeTitle: {
    fontFamily: FONT_FAMILY.sans,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -0.68, // -2%
  },
  heading: {
    fontFamily: FONT_FAMILY.sans,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.48, // -2%
    fontVariant: ['tabular-nums'],
  },
  subheading: {
    fontFamily: FONT_FAMILY.sans,
    fontWeight: FONT_WEIGHTS.semibold,
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.34, // -2%
  },
  title: {
    fontFamily: FONT_FAMILY.sans,
    fontWeight: FONT_WEIGHTS.semibold,
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: -0.3, // -2%
  },
  body: {
    fontFamily: FONT_FAMILY.sans,
    fontWeight: FONT_WEIGHTS.regular,
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: -0.3, // -2%
  },
  caption: {
    fontFamily: FONT_FAMILY.sans,
    fontWeight: FONT_WEIGHTS.semibold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: -0.24, // -2%
    fontVariant: ['tabular-nums'],
  },
  micro: {
    fontFamily: FONT_FAMILY.sans,
    fontWeight: FONT_WEIGHTS.semibold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: -0.22,
    fontVariant: ['tabular-nums'],
  },
  editorialAccent: {
    fontFamily: FONT_FAMILY.sans,
    fontWeight: FONT_WEIGHTS.semibold,
    letterSpacing: -0.3,
  },
};
