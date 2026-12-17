import React, { useEffect } from 'react';
import { View, StyleSheet, Animated, Platform } from 'react-native';
import { Heading, Caption } from '../components/Typography';
import AtmosphericGradient from '../components/AtmosphericGradient';

export default function SplashScreen({ theme }) {
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: Platform.OS !== 'web',
        })
      ])
    ).start();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <AtmosphericGradient theme={theme} height={280} />
      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
        <Heading color={theme.primary} style={styles.title}>/</Heading>
        <Heading color={theme.text} style={styles.title}>anchor</Heading>
      </View>
      
      <Animated.View style={{ opacity, marginTop: 40 }}>
        <Caption color={theme.textSecondary}>LOADING...</Caption>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 44,
    lineHeight: 50,
    letterSpacing: -0.88,
  }
});
