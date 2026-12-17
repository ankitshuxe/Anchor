import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Defs, RadialGradient, LinearGradient, Stop, Rect } from 'react-native-svg';

export default function AtmosphericGradient({ theme, height = 260 }) {
  return (
    <View style={[styles.wrap, { height }]} pointerEvents="none">
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 400 260">
        <Defs>
          <RadialGradient id="orangeGlow" cx="22%" cy="12%" r="70%" fx="22%" fy="12%">
            <Stop offset="0%" stopColor={theme.gradientOrange} stopOpacity="0.14" />
            <Stop offset="55%" stopColor={theme.gradientOrange} stopOpacity="0.05" />
            <Stop offset="100%" stopColor={theme.background} stopOpacity="0" />
          </RadialGradient>

          <RadialGradient id="yellowGlow" cx="78%" cy="18%" r="65%" fx="78%" fy="18%">
            <Stop offset="0%" stopColor={theme.gradientYellow} stopOpacity="0.1" />
            <Stop offset="55%" stopColor={theme.gradientYellow} stopOpacity="0.03" />
            <Stop offset="100%" stopColor={theme.background} stopOpacity="0" />
          </RadialGradient>

          <LinearGradient id="bottomFade" x1="0%" y1="35%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={theme.background} stopOpacity="0" />
            <Stop offset="100%" stopColor={theme.background} stopOpacity="1" />
          </LinearGradient>
        </Defs>

        <Rect x="0" y="0" width="400" height="260" fill="url(#orangeGlow)" />
        <Rect x="0" y="0" width="400" height="260" fill="url(#yellowGlow)" />
        <Rect x="0" y="0" width="400" height="260" fill="url(#bottomFade)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
});
