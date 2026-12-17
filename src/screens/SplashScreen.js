import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Heading,
  Caption,
  SPACING,
  TYPE_SCALE,
  USE_NATIVE_DRIVER,
} from '../design-system';

const MIN_DISPLAY_MS = 1450;

export default function SplashScreen({ theme, isReady = false, onFinish }) {
  const insets = useSafeAreaInsets();
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const slashOpacity = useRef(new Animated.Value(0)).current;
  const slashScale = useRef(new Animated.Value(0.88)).current;
  // Start `/` visually centered, then glide left as "anchor" reveals
  const rowTranslateX = useRef(new Animated.Value(56)).current;
  const wordOpacity = useRef(new Animated.Value(0)).current;
  const wordTranslateX = useRef(new Animated.Value(-10)).current;
  const footerOpacity = useRef(new Animated.Value(0)).current;

  const minTimePassed = useRef(false);
  const readyRef = useRef(isReady);
  const hasDismissed = useRef(false);

  readyRef.current = isReady;

  const tryDismiss = () => {
    if (hasDismissed.current) return;
    if (!minTimePassed.current || !readyRef.current) return;
    hasDismissed.current = true;

    Animated.timing(containerOpacity, {
      toValue: 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start(() => {
      if (onFinish) onFinish();
    });
  };

  useEffect(() => {
    Animated.sequence([
      // Step 1: "/" appears centered
      Animated.parallel([
        Animated.timing(slashOpacity, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(slashScale, {
          toValue: 1,
          speed: 20,
          bounciness: 5,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(footerOpacity, {
          toValue: 1,
          duration: 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
      Animated.delay(140),
      // Step 2: "/" glides into "/anchor"
      Animated.parallel([
        Animated.timing(rowTranslateX, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(wordOpacity, {
          toValue: 1,
          duration: 380,
          delay: 60,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(wordTranslateX, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
    ]).start();

    const timer = setTimeout(() => {
      minTimePassed.current = true;
      tryDismiss();
    }, MIN_DISPLAY_MS);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isReady) {
      tryDismiss();
    }
  }, [isReady]);

  return (
    <Animated.View
      pointerEvents="auto"
      style={[
        styles.overlay,
        {
          backgroundColor: theme.background,
          opacity: containerOpacity,
        },
      ]}
    >
      <View style={styles.center}>
        <Animated.View
          style={[
            styles.logoRow,
            { transform: [{ translateX: rowTranslateX }] },
          ]}
        >
          <Animated.View
            style={{
              opacity: slashOpacity,
              transform: [{ scale: slashScale }],
            }}
          >
            <Heading color={theme.accent || theme.primary} style={styles.title}>
              /
            </Heading>
          </Animated.View>

          <Animated.View
            style={{
              opacity: wordOpacity,
              transform: [{ translateX: wordTranslateX }],
            }}
          >
            <Heading color={theme.text} style={styles.title}>
              anchor
            </Heading>
          </Animated.View>
        </Animated.View>
      </View>

      <Animated.View
        style={[
          styles.footer,
          {
            paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.md,
            opacity: footerOpacity,
          },
        ]}
      >
        <Caption color={theme.textSecondary} style={styles.version}>
          v1.1
        </Caption>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    elevation: 999,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  title: {
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -0.8,
  },
  footer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  version: {
    fontSize: TYPE_SCALE.micro.fontSize,
    lineHeight: TYPE_SCALE.micro.lineHeight,
    letterSpacing: 0.6,
    opacity: 0.55,
  },
});
