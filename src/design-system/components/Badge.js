import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Caption } from './Typography';
import { RADII, SPACING } from '../tokens/spacing';

export default function Badge({
  label,
  icon,
  tone = 'neutral', // 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'solid'
  theme,
  style,
  textStyle,
}) {
  const getToneColors = () => {
    switch (tone) {
      case 'accent':
        return { bg: theme.accentSoft, fg: theme.accent };
      case 'success':
        return { bg: theme.successSoft, fg: theme.success };
      case 'warning':
        return { bg: theme.warningSoft, fg: theme.warning };
      case 'danger':
        return { bg: theme.dangerSoft, fg: theme.danger };
      case 'solid':
        return { bg: theme.primary, fg: theme.primaryText };
      case 'neutral':
      default:
        return { bg: theme.surfaceMuted, fg: theme.textSecondary };
    }
  };

  const palette = getToneColors();

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      {icon}
      <Caption color={palette.fg} style={[styles.label, textStyle]}>
        {label}
      </Caption>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs + 1,
    borderRadius: RADII.pill,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
  },
});
