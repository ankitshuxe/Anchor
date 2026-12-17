/**
 * Anchor Design System — Motion Tokens & Primitives
 */
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  LayoutAnimation,
  Platform,
  Pressable,
  UIManager,
} from 'react-native';
import { triggerHaptic } from '../../lib/haptics';

export { triggerHaptic };

export const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export const MOTION = {
  duration: {
    fast: 75,
    normal: 200,
    layout: 220,
    sheetOpen: 250,
    sheetClose: 200,
  },
  spring: {
    pressIn: { speed: 38, bounciness: 4 },
    pressOut: { speed: 28, bounciness: 7 },
    checkbox: { friction: 4, tension: 220 },
    sheet: {
      damping: 20,
      stiffness: 100,
      restDisplacementThreshold: 10,
      restSpeedThreshold: 10,
    },
  },
};

const isNewArchitecture = global?.nativeFabricUIManager != null;

if (
  Platform.OS === 'android' &&
  !isNewArchitecture &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export const animateLayout = () => {
  if (Platform.OS === 'web') return;
  LayoutAnimation.configureNext({
    duration: MOTION.duration.layout,
    create: {
      type: LayoutAnimation.Types.easeInEaseOut,
      property: LayoutAnimation.Properties.opacity,
    },
    update: {
      type: LayoutAnimation.Types.easeInEaseOut,
    },
    delete: {
      type: LayoutAnimation.Types.easeInEaseOut,
      property: LayoutAnimation.Properties.opacity,
    },
  });
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PressableScale({
  children,
  onPress,
  onLongPress,
  style,
  scaleTo = 0.96,
  disabled = false,
  hitSlop,
  accessibilityRole,
  accessibilityLabel,
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: scaleTo,
      useNativeDriver: USE_NATIVE_DRIVER,
      ...MOTION.spring.pressIn,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: USE_NATIVE_DRIVER,
      ...MOTION.spring.pressOut,
    }).start();
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      hitSlop={hitSlop}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}

export function FadeSlideIn({
  children,
  delay = 0,
  offsetY = 10,
  duration = MOTION.duration.layout,
  style,
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(offsetY)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [delay, duration]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function AnimatedCheckbox({
  checked,
  onPress,
  borderColor,
  backgroundColor,
  size = 22,
  borderRadius = 11,
  children,
  style,
  accessibilityLabel,
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 0.82,
        duration: MOTION.duration.fast,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.spring(scale, {
        toValue: 1,
        ...MOTION.spring.checkbox,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [checked]);

  return (
    <Pressable
      onPress={() => {
        triggerHaptic(checked ? 'light' : 'success');
        if (onPress) onPress();
      }}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View
        style={[
          {
            width: size,
            height: size,
            borderRadius,
            borderWidth: 1.6,
            borderColor,
            backgroundColor,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ scale }],
          },
          style,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

export function ScreenTransition({
  children,
  transitionKey,
  offsetY = 8,
  duration = MOTION.duration.normal,
  style,
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(offsetY)).current;

  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(offsetY);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [transitionKey]);

  return (
    <Animated.View
      style={[
        { flex: 1, opacity, transform: [{ translateY }] },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function StaggeredItem({
  children,
  index = 0,
  stepMs = 35,
  maxDelayMs = 210,
  offsetY = 8,
  style,
}) {
  const delay = Math.min(index * stepMs, maxDelayMs);
  return (
    <FadeSlideIn delay={delay} offsetY={offsetY} style={style}>
      {children}
    </FadeSlideIn>
  );
}
