import React from 'react';
import { Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { PressableScale } from '../tokens/motion';
import { FONT_FAMILY, FONT_WEIGHTS } from '../tokens/typography';
import { RADII, BORDERS } from '../tokens/spacing';
import { triggerHaptic } from '../../lib/haptics';

const SIZE_STYLES = {
  sm: {
    minHeight: 36,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: -0.26,
    gap: 6,
  },
  md: {
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: RADII.md,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.3,
    gap: 8,
  },
  lg: {
    minHeight: 54,
    paddingVertical: 15,
    paddingHorizontal: 22,
    borderRadius: 14,
    fontSize: 16,
    lineHeight: 21,
    letterSpacing: -0.32,
    gap: 10,
  },
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  pill = false,
  fullWidth = false,
  loading = false,
  icon,
  rightIcon,
  theme,
  style,
  textStyle,
  disabled = false,
}) {
  const sizeSpec = SIZE_STYLES[size] || SIZE_STYLES.md;

  const getColors = () => {
    switch (variant) {
      case 'primary':
        return {
          bg: theme.primary,
          border: theme.primary,
          borderWidth: 0,
          text: theme.primaryText,
        };
      case 'secondary':
      case 'surface':
        return {
          bg: theme.surfaceMuted,
          border: theme.border,
          borderWidth: 0,
          text: theme.text,
        };
      case 'elevated':
      case 'card':
        return {
          bg: theme.surface,
          border: theme.border,
          borderWidth: BORDERS.hairline,
          text: theme.text,
        };
      case 'outline':
        return {
          bg: 'transparent',
          border: theme.border,
          borderWidth: BORDERS.thin,
          text: theme.text,
        };
      case 'danger':
        return {
          bg: theme.danger,
          border: theme.danger,
          borderWidth: 0,
          text: theme.onColor || '#FFFFFF',
        };
      case 'dangerSoft':
        return {
          bg: theme.dangerSoft,
          border: 'transparent',
          borderWidth: 0,
          text: theme.danger,
        };
      case 'accent':
        return {
          bg: theme.accent,
          border: theme.accent,
          borderWidth: 0,
          text: theme.onColor || '#FFFFFF',
        };
      case 'accentSoft':
        return {
          bg: theme.accentSoft,
          border: 'transparent',
          borderWidth: 0,
          text: theme.primary,
        };
      case 'ghost':
      case 'transparent':
        return {
          bg: 'transparent',
          border: 'transparent',
          borderWidth: 0,
          text: theme.textSecondary,
        };
      default:
        return {
          bg: theme.primary,
          border: theme.primary,
          borderWidth: 0,
          text: theme.primaryText,
        };
    }
  };

  const palette = getColors();
  const isDisabled = disabled || loading;

  return (
    <PressableScale
      style={[
        styles.button,
        {
          minHeight: sizeSpec.minHeight,
          paddingVertical: sizeSpec.paddingVertical,
          paddingHorizontal: sizeSpec.paddingHorizontal,
          borderRadius: pill ? RADII.pill : sizeSpec.borderRadius,
          gap: sizeSpec.gap,
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: palette.borderWidth,
          opacity: isDisabled ? 0.5 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
      onPress={() => {
        triggerHaptic('light');
        if (onPress) onPress();
      }}
      disabled={isDisabled}
      scaleTo={0.97}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <>
          {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
          {title ? (
            <Text
              style={[
                styles.text,
                {
                  color: palette.text,
                  fontSize: sizeSpec.fontSize,
                  lineHeight: sizeSpec.lineHeight,
                  letterSpacing: sizeSpec.letterSpacing,
                },
                textStyle,
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
          ) : null}
          {rightIcon ? <View style={styles.iconWrap}>{rightIcon}</View> : null}
        </>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: FONT_FAMILY.sans,
    fontWeight: FONT_WEIGHTS.semibold,
    textAlign: 'center',
  },
});
