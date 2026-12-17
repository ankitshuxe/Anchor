import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Body } from './Typography';
import { PressableScale, animateLayout } from '../theme/motion';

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
                borderWidth: StyleSheet.hairlineWidth,
              },
            ]}
            onPress={() => {
              animateLayout();
              onSelect(key);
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
                  fontWeight: isActive ? '700' : '500',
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
    borderRadius: 12,
    padding: 4,
    gap: 3,
    marginBottom: 18,
  },
  segment: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 14,
    lineHeight: 19,
  },
});
