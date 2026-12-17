import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalendarBlank, CheckCircle, Repeat, Target, Plus } from 'phosphor-react-native';
import { HELVETICA_FONT, PressableScale, USE_NATIVE_DRIVER, triggerHaptic } from '../design-system';

function TabPill({ label, Icon, isActive, onPress, theme }) {
  const pop = useRef(new Animated.Value(isActive ? 1 : 0.98)).current;
  const labelOpacity = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(pop, {
        toValue: isActive ? 1 : 0.98,
        speed: 28,
        bounciness: isActive ? 7 : 2,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(labelOpacity, {
        toValue: isActive ? 1 : 0,
        duration: 160,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [isActive]);

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.93}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Animated.View
        style={[
          styles.tabBtn,
          isActive
            ? [styles.tabBtnActive, { backgroundColor: theme.navDockPill }]
            : [styles.tabBtnInactive, { backgroundColor: theme.navDockCircle }],
          { transform: [{ scale: pop }] },
        ]}
      >
        <Icon
          size={21}
          color={isActive ? '#FFFFFF' : theme.navDockIcon}
          weight="bold"
        />
        {isActive && (
          <Animated.Text
            style={[
              styles.activeLabel,
              { color: '#FFFFFF', opacity: labelOpacity },
            ]}
            numberOfLines={1}
          >
            {label}
          </Animated.Text>
        )}
      </Animated.View>
    </PressableScale>
  );
}

export default function BottomTabBar({ activeTab, setActiveTab, onQuickAdd, theme }) {
  const insets = useSafeAreaInsets();
  const tabs = [
    { id: 'Home', label: 'Today', Icon: CalendarBlank },
    { id: 'Tasks', label: 'Tasks', Icon: CheckCircle },
    { id: 'Habits', label: 'Habits', Icon: Repeat },
    { id: 'Goals', label: 'Goals', Icon: Target },
  ];

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: theme.navDockBg,
          paddingBottom: Math.max(insets.bottom, 12) + 6,
        },
      ]}
    >
      <View style={styles.tabsRow}>
        <View style={styles.navGroup}>
          {tabs.map((tab) => (
            <TabPill
              key={tab.id}
              {...tab}
              isActive={activeTab === tab.id}
              onPress={() => {
                if (activeTab !== tab.id) {
                  triggerHaptic('light');
                  setActiveTab(tab.id);
                }
              }}
              theme={theme}
            />
          ))}
        </View>

        <PressableScale
          onPress={() => {
            triggerHaptic('medium');
            if (onQuickAdd) onQuickAdd();
          }}
          scaleTo={0.92}
          style={[styles.addBtn, { backgroundColor: theme.navDockAddBg }]}
          accessibilityRole="button"
          accessibilityLabel="Quick add"
        >
          <Plus size={24} color={theme.navDockAddIcon} weight="bold" />
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingTop: 14,
    paddingHorizontal: 16,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  navGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: 24,
  },
  tabBtnActive: {
    paddingHorizontal: 14,
    gap: 6,
  },
  tabBtnInactive: {
    width: 48,
    paddingHorizontal: 0,
  },
  activeLabel: {
    fontFamily: HELVETICA_FONT,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  addBtn: {
    width: 58,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
