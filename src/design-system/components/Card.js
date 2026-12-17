import React from 'react';
import { View, StyleSheet } from 'react-native';
import { RADII, SPACING, BORDERS } from '../tokens/spacing';

export default function Card({
  children,
  theme,
  variant = 'surface', // 'surface' | 'elevated' | 'muted' | 'outline'
  padding = SPACING.cardPadding,
  radius = RADII.lg,
  style,
}) {
  const getSurfaceStyle = () => {
    switch (variant) {
      case 'muted':
        return {
          backgroundColor: theme.surfaceMuted,
          borderColor: theme.border,
          borderWidth: BORDERS.thin,
        };
      case 'outline':
        return {
          backgroundColor: theme.background,
          borderColor: theme.border,
          borderWidth: BORDERS.thin,
        };
      case 'elevated':
      case 'surface':
      default:
        return {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: BORDERS.hairline,
        };
    }
  };

  return (
    <View
      style={[
        styles.base,
        { borderRadius: radius, padding },
        getSurfaceStyle(),
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
});
