import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Body } from './Typography';
import { PressableScale, animateLayout, triggerHaptic } from '../tokens/motion';
import { RADII, SPACING, BORDERS } from '../tokens/spacing';
import { FONT_WEIGHTS } from '../tokens/typography';

export default function SegmentedControl({
  options,
  selected,
  onSelect,
  theme,
  style,
}) {
  return (
    <View
      style={[
        styles.track,
        { backgroundColor: theme.surfaceMuted },
        style,
      ]}
    >
      {options.map((opt) => {
        const key = typeof opt === 'string' ? opt : opt.key;
        const label = typeof opt === 'string' ? opt : opt.label;
        const isActive = selected === key;

        return (
          <PressableScale
            key={key}
            style={[
              styles.segment,
              isActive && {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderWidth: BORDERS.hairline,
              },
            ]}
            onPress={() => {
              if (!isActive) {
                triggerHaptic('light');
                animateLayout();
                onSelect(key);
              }
            }}
            scaleTo={0.97}
            accessibilityRole="button"
            accessibilityLabel={label}
          >
            <Body
              style={[
                styles.text,
                {
                  color: isActive ? theme.text : theme.textSecondary,
                  fontWeight: isActive ? FONT_WEIGHTS.bold : FONT_WEIGHTS.medium,
                },
              ]}
              numberOfLines={1}
            >
              {label}
            </Body>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderRadius: RADII.pill,
    padding: SPACING.xs,
    gap: 3,
    marginBottom: 18,
  },
  segment: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 14,
    lineHeight: 19,
  },
});
