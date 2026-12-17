import React from 'react';
import { Text, StyleSheet, Platform } from 'react-native';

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

export const HELVETICA_FONT = Platform.select({
  ios: 'Outfit',
  android: 'Outfit',
  web: '"Outfit", -apple-system, BlinkMacSystemFont, sans-serif',
  default: 'Outfit',
});

export const SERIF_ITALIC_FONT = Platform.select({
  ios: 'Georgia',
  web: '"Playfair Display", Georgia, serif',
  default: 'serif',
});

export const LargeTitle = ({ children, style, color, ...props }) => (
  <Text style={[styles.base, styles.largeTitle, color && { color }, style]} {...props}>
    {children}
  </Text>
);

export const EditorialAccent = ({ children, style, color, ...props }) => (
  <Text style={[styles.editorialAccent, color && { color }, style]} {...props}>
    {children}
  </Text>
);

export const Heading = ({ children, style, color, ...props }) => (
  <Text style={[styles.base, styles.heading, color && { color }, style]} {...props}>
    {children}
  </Text>
);

export const Subheading = ({ children, style, color, ...props }) => (
  <Text style={[styles.base, styles.subheading, color && { color }, style]} {...props}>
    {children}
  </Text>
);

export const Title = ({ children, style, color, ...props }) => (
  <Text style={[styles.base, styles.title, color && { color }, style]} {...props}>
    {children}
  </Text>
);

export const Body = ({ children, style, color, ...props }) => (
  <Text style={[styles.base, styles.body, color && { color }, style]} {...props}>
    {children}
  </Text>
);

export const Caption = ({ children, style, color, ...props }) => (
  <Text style={[styles.base, styles.caption, color && { color }, style]} {...props}>
    {children}
  </Text>
);

const styles = StyleSheet.create({
  base: {
    fontFamily: HELVETICA_FONT,
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: -0.3, // -2% of 15px
  },
  largeTitle: {
    fontFamily: HELVETICA_FONT,
    fontWeight: '700',
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -0.68, // -2% of 34px
  },
  editorialAccent: {
    fontFamily: HELVETICA_FONT,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  heading: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    letterSpacing: -0.48, // -2% of 24px
    fontVariant: ['tabular-nums'],
  },
  subheading: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '600',
    letterSpacing: -0.34, // -2% of 17px
  },
  title: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
    letterSpacing: -0.3, // -2% of 15px
  },
  body: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400',
    letterSpacing: -0.3, // -2% of 15px
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: -0.24, // -2% of 12px
    fontVariant: ['tabular-nums'],
  },
});
