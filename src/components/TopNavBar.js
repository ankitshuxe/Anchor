import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChartBar, GearSix } from 'phosphor-react-native';
import { HELVETICA_FONT } from './Typography';
import { PressableScale } from '../theme/motion';

export default function TopNavBar({ activeTab, setActiveTab, theme }) {
  const insets = useSafeAreaInsets();
  const isStats = activeTab === 'Stats';
  const isSettings = activeTab === 'Settings';

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: 'transparent',
          paddingTop: insets.top + 6,
        },
      ]}
    >
      <PressableScale
        onPress={() => setActiveTab(isStats ? 'Home' : 'Stats')}
        scaleTo={0.9}
        style={[
          styles.iconBtn,
          {
            backgroundColor: isStats ? theme.accentSoft : theme.surface,
            borderColor: theme.border,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Progress and stats"
      >
        <ChartBar
          size={21}
          color={theme.primary}
          weight={isStats ? 'fill' : 'bold'}
        />
      </PressableScale>

      <PressableScale
        onPress={() => setActiveTab(isSettings ? 'Home' : 'Settings')}
        scaleTo={0.9}
        style={[
          styles.iconBtn,
          {
            backgroundColor: isSettings ? theme.accentSoft : theme.surface,
            borderColor: theme.border,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Settings"
      >
        <GearSix
          size={21}
          color={theme.primary}
          weight={isSettings ? 'fill' : 'bold'}
        />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
