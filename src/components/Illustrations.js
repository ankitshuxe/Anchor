import React from 'react';
import { View, StyleSheet } from 'react-native';
import { CheckCircle, Repeat, Target } from 'phosphor-react-native';

function PlaceholderIllustration({ theme, width = 260, height = 220, icon }) {
  const size = Math.min(width, height);
  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      {icon}
    </View>
  );
}

export const ClarityIllustration = ({ theme, width = 260, height = 220 }) => (
  <PlaceholderIllustration
    theme={theme}
    width={width}
    height={height}
    icon={<CheckCircle size={56} color={theme.primary} weight="regular" />}
  />
);

export const AwarenessIllustration = ({ theme, width = 260, height = 220 }) => (
  <PlaceholderIllustration
    theme={theme}
    width={width}
    height={height}
    icon={<Repeat size={56} color={theme.primary} weight="regular" />}
  />
);

export const ActionIllustration = ({ theme, width = 260, height = 220 }) => (
  <PlaceholderIllustration
    theme={theme}
    width={width}
    height={height}
    icon={<Target size={56} color={theme.primary} weight="regular" />}
  />
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
