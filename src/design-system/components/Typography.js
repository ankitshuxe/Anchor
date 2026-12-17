import React from 'react';
import { Text, StyleSheet } from 'react-native';
import {
  TYPE_SCALE,
  HELVETICA_FONT,
  SERIF_ITALIC_FONT,
} from '../tokens/typography';

export { HELVETICA_FONT, SERIF_ITALIC_FONT };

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
    fontFamily: TYPE_SCALE.body.fontFamily,
    fontSize: TYPE_SCALE.body.fontSize,
    lineHeight: TYPE_SCALE.body.lineHeight,
    letterSpacing: TYPE_SCALE.body.letterSpacing,
  },
  largeTitle: TYPE_SCALE.largeTitle,
  editorialAccent: TYPE_SCALE.editorialAccent,
  heading: TYPE_SCALE.heading,
  subheading: TYPE_SCALE.subheading,
  title: TYPE_SCALE.title,
  body: TYPE_SCALE.body,
  caption: TYPE_SCALE.caption,
});
