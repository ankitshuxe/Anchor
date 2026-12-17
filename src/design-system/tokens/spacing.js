/**
 * Anchor Design System — Spacing, Radii, Borders & Layout Tokens
 */
import { StyleSheet } from 'react-native';

export const SPACING = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,

  // Semantic layout spacing
  screenPadding: 20,
  sectionGap: 24,
  cardPadding: 14,
  cardGap: 10,
  sheetPaddingHorizontal: 20,
  sheetPaddingBottom: 28,
};

export const RADII = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  sheet: 30,
  pill: 999,
};

export const BORDERS = {
  hairline: StyleSheet.hairlineWidth,
  thin: 1,
  medium: 1.6,
  thick: 2,
};

export const LAYOUT = {
  minTouchTarget: 44,
  checkboxSize: 22,
  checkboxRadius: 7,
  checkboxCircleRadius: 11,
};
