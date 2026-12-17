import React, { useRef, useState } from 'react';
import { View, StyleSheet, Dimensions, Animated, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Heading, Caption, Body, PressableScale, FadeSlideIn, triggerHaptic } from '../design-system';
import AtmosphericGradient from '../components/AtmosphericGradient';
import {
  AwarenessIllustration,
  ClarityIllustration,
  ActionIllustration,
} from '../components/Illustrations';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLIDES = [
  {
    subtitle: "TASKS",
    title: "/own your day",
    description: "Plan what matters today. Add due times, set importance levels, and clear your list one step at a time.",
    Illustration: ClarityIllustration,
  },
  {
    subtitle: "HABITS",
    title: "/shape your routine",
    description: "Build habits that stick—or break the ones holding you back. Track streaks without the guilt.",
    Illustration: AwarenessIllustration,
  },
  {
    subtitle: "GOALS",
    title: "/reach what matters",
    description: "Turn big ambitions into clear milestones. Link daily habits and tasks to see steady progress.",
    Illustration: ActionIllustration,
  },
];

export default function WelcomeScreen({ theme, onStart }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef(null);

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { 
      useNativeDriver: false,
      listener: (event) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        setCurrentIndex(Math.round(index));
      }
    }
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <AtmosphericGradient theme={theme} height={260} />
      <View style={styles.topBar}>
        <PressableScale
          onPress={() => {
            triggerHaptic('light');
            onStart();
          }}
          scaleTo={0.95}
          style={styles.skipBtn}
          accessibilityRole="button"
          accessibilityLabel="Skip onboarding"
        >
          <Caption color={theme.textSecondary} style={styles.skipText}>
            Skip
          </Caption>
        </PressableScale>
      </View>
      <Animated.ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {SLIDES.map((slide, index) => {
          const Illustration = slide.Illustration;
          const inputRange = [
            (index - 1) * SCREEN_WIDTH,
            index * SCREEN_WIDTH,
            (index + 1) * SCREEN_WIDTH,
          ];
          const heroScale = scrollX.interpolate({
            inputRange,
            outputRange: [0.88, 1, 0.88],
            extrapolate: 'clamp',
          });
          const heroOpacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.35, 1, 0.35],
            extrapolate: 'clamp',
          });
          const heroTranslateY = scrollX.interpolate({
            inputRange,
            outputRange: [16, 0, 16],
            extrapolate: 'clamp',
          });
          return (
            <View key={index} style={[styles.slide, { width: SCREEN_WIDTH }]}>
              <View style={styles.imageContainer}>
                <Animated.View
                  style={{
                    opacity: heroOpacity,
                    transform: [{ scale: heroScale }, { translateY: heroTranslateY }],
                  }}
                >
                  <Illustration theme={theme} width={260} height={215} />
                </Animated.View>
              </View>
              <View style={styles.textContainer}>
                <Caption color={theme.textSecondary} style={styles.subtitle}>
                  {slide.subtitle}
                </Caption>
                <Heading color={theme.text} style={styles.title}>
                  <Text style={{ color: theme.primary }}>/</Text>
                  {slide.title.slice(1)}
                </Heading>
                <Body color={theme.textSecondary} style={styles.description}>
                  {slide.description}
                </Body>
              </View>
            </View>
          );
        })}
      </Animated.ScrollView>

      <FadeSlideIn delay={120} offsetY={12} style={styles.footer}>
        <View style={styles.pagination}>
          {SLIDES.map((_, i) => {
            const opacity = scrollX.interpolate({
              inputRange: [(i - 1) * SCREEN_WIDTH, i * SCREEN_WIDTH, (i + 1) * SCREEN_WIDTH],
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            const width = scrollX.interpolate({
              inputRange: [(i - 1) * SCREEN_WIDTH, i * SCREEN_WIDTH, (i + 1) * SCREEN_WIDTH],
              outputRange: [8, 24, 8],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View
                key={i}
                style={[
                  styles.dot,
                  { backgroundColor: theme.primary, opacity, width }
                ]}
              />
            );
          })}
        </View>

        <Button 
          title={currentIndex === SLIDES.length - 1 ? "Start Tracking" : "Next"} 
          onPress={() => {
            if (currentIndex === SLIDES.length - 1) {
              onStart();
            } else {
              scrollViewRef.current?.scrollTo({
                x: (currentIndex + 1) * SCREEN_WIDTH,
                animated: true
              });
            }
          }} 
          theme={theme} 
          size="lg"
          pill
          variant="primary"
        />
      </FadeSlideIn>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  skipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  skipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  scrollView: { flex: 1 },
  slide: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: 28, paddingBottom: 36 },
  imageContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  textContainer: { gap: 10, minHeight: 165 },
  subtitle: { fontSize: 11, fontWeight: '700', letterSpacing: 1.6 },
  title: { fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -0.64 },
  description: { fontSize: 16, lineHeight: 24, marginTop: 2 },
  footer: { paddingHorizontal: 24, paddingBottom: 36 },
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 24 },
  dot: { width: 8, height: 8, borderRadius: 4 }
});
