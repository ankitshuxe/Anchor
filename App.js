import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme, View, DeviceEventEmitter, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { CheckCircle, Repeat, Target, CaretRight } from 'phosphor-react-native';
import {
  getTheme,
  ScreenTransition,
  BottomSheet,
  PopupSheet,
  PressableScale,
  triggerHaptic,
  Title,
  Body,
  Caption,
} from './src/design-system';
import HomeScreen from './src/screens/HomeScreen';
import TasksScreen from './src/screens/TasksScreen';
import HabitsScreen from './src/screens/HabitsScreen';
import GoalsScreen from './src/screens/GoalsScreen';
import StatsScreen from './src/screens/StatsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ReviewScreen from './src/screens/ReviewScreen';
import RemindersScreen from './src/screens/RemindersScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import SplashScreen from './src/screens/SplashScreen';
import TopNavBar from './src/components/TopNavBar';
import AtmosphericGradient from './src/components/AtmosphericGradient';
import BottomTabBar from './src/components/BottomTabBar';

import AddHabitModal from './src/components/AddHabitModal';
import AddTaskModal from './src/components/AddTaskModal';
import AddGoalModal from './src/components/AddGoalModal';

import CelebrationModal from './src/components/CelebrationModal';
import ShareInsightModal from './src/components/ShareInsightModal';
import { TouchableOpacity, StyleSheet } from 'react-native';
import LoginScreen from './src/screens/LoginScreen';

import { useAnchorStore } from './src/store/useAnchorStore';
import { supabase } from './src/lib/supabase';
import Notifications from './src/lib/notifications';
import { applyDarkSystemNavBar } from './src/lib/navigationBar';

if (Notifications) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export default function App() {
  const systemColorScheme = useColorScheme();
  const themePreference = useAnchorStore((state) => state.themePreference);
  const activeScheme = themePreference === 'system' ? (systemColorScheme || 'light') : themePreference;
  const theme = getTheme(activeScheme);
  const isDarkMode = activeScheme === 'dark';
  
  const hasHabits = useAnchorStore((state) => state.habits.length > 0);
  const isLoggedIn = useAnchorStore((state) => state.isLoggedIn);
  const setLoggedIn = useAnchorStore((state) => state.setLoggedIn);
  const hasSeenOnboarding = useAnchorStore((state) => state.hasSeenOnboarding);
  const setHasSeenOnboarding = useAnchorStore((state) => state.setHasSeenOnboarding);
  
  const [isReady, setIsReady] = useState(false);
  const [splashVisible, setSplashVisible] = useState(true);
  const [activeTab, setActiveTab] = useState('Home');
  const [quickAddVisible, setQuickAddVisible] = useState(false);
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const celebration = useAnchorStore((state) => state.celebration);
  const dismissCelebration = useAnchorStore((state) => state.dismissCelebration);
  const habitModal = useAnchorStore((state) => state.habitModal);
  const openHabitModal = useAnchorStore((state) => state.openHabitModal);
  const closeHabitModal = useAnchorStore((state) => state.closeHabitModal);
  const taskModal = useAnchorStore((state) => state.taskModal);
  const openTaskModal = useAnchorStore((state) => state.openTaskModal);
  const closeTaskModal = useAnchorStore((state) => state.closeTaskModal);
  const goalModal = useAnchorStore((state) => state.goalModal);
  const openGoalModal = useAnchorStore((state) => state.openGoalModal);
  const closeGoalModal = useAnchorStore((state) => state.closeGoalModal);

  const handleQuickAdd = () => {
    if (activeTab === 'Tasks') {
      openTaskModal(null, format(new Date(), 'yyyy-MM-dd'));
    } else if (activeTab === 'Habits') {
      openHabitModal();
    } else if (activeTab === 'Goals') {
      openGoalModal();
    } else {
      setQuickAddVisible(true);
    }
  };

  useEffect(() => {
    // Check initial Supabase session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setLoggedIn(true);
        useAnchorStore.getState().fetchCloudData();
      }
      setIsReady(true);
    });

    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || session) {
        setLoggedIn(true);
        useAnchorStore.getState().fetchCloudData();
      } else if (event === 'SIGNED_OUT') {
        setLoggedIn(false);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    applyDarkSystemNavBar();
  }, [activeScheme]);

  useEffect(() => {
    if (!Notifications) return;
    // Request notification permissions
    const requestPermissions = async () => {
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== 'granted') {
        await Notifications.requestPermissionsAsync();
      }
    };
    requestPermissions();
  }, []);

  useEffect(() => {
    // 1. Listen for deep links when app is cold started or in background
    const { Linking } = require('react-native');

    const handleUrl = async (url) => {
      if (url && url.includes('zenHabitWidget://checkoff/')) {
        const match = url.match(/checkoff\/(.+)/);
        if (match && match[1]) {
          const habitId = match[1];
          const today = format(new Date(), 'yyyy-MM-dd');
          useAnchorStore.getState().toggleCompletion(habitId, today);
        }
      }
    };

    // Check initial URL (cold start)
    Linking.getInitialURL().then(handleUrl);
    
    // Listen for URLs while app is open
    const linkingSub = Linking.addEventListener('url', ({ url }) => handleUrl(url));

    // 2. Listen for widget clicks natively over the bridge (if module triggers it)
    const subscription = DeviceEventEmitter.addListener('widgetClick', (event) => {
      if (event && event.actionUrl) {
        handleUrl(event.actionUrl);
      }
    });
    
    return () => {
      subscription.remove();
      linkingSub.remove();
    };
  }, []);

  const renderContent = () => {
    if (splashVisible) {
      return (
        <SplashScreen
          theme={theme}
          isReady={isReady}
          onFinish={() => setSplashVisible(false)}
        />
      );
    }

    if (!isReady) {
      return <View style={{ flex: 1, backgroundColor: theme.background }} />;
    }

    if (!isLoggedIn) {
      return (
        <ScreenTransition transitionKey="login" style={{ backgroundColor: theme.background }}>
          <LoginScreen theme={theme} />
          <PopupSheet theme={theme} />
        </ScreenTransition>
      );
    }

    if (!hasSeenOnboarding) {
      return (
        <ScreenTransition transitionKey="onboarding" style={{ backgroundColor: theme.background }}>
          <WelcomeScreen
            theme={theme}
            onStart={() => {
              setHasSeenOnboarding(true);
            }}
          />
          <AddHabitModal
            visible={habitModal?.visible}
            onClose={closeHabitModal}
            theme={theme}
            habitId={habitModal?.habitId}
          />
          <PopupSheet theme={theme} />
        </ScreenTransition>
      );
    }

    return (
      <View style={{ flex: 1, backgroundColor: theme.navDockBg }}>
        <View
          style={{
            flex: 1,
            backgroundColor: theme.background,
            borderBottomLeftRadius: 30,
            borderBottomRightRadius: 30,
            overflow: 'hidden',
          }}
        >
          <AtmosphericGradient theme={theme} height={270} />
          <TopNavBar 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            theme={theme} 
          />
          <ScreenTransition transitionKey={activeTab} offsetY={6} duration={180}>
            {activeTab === 'Home' && <HomeScreen theme={theme} />}
            {activeTab === 'Tasks' && <TasksScreen theme={theme} />}
            {activeTab === 'Habits' && <HabitsScreen theme={theme} />}
            {activeTab === 'Goals' && <GoalsScreen theme={theme} />}
            {activeTab === 'Stats' && (
              <StatsScreen
                theme={theme}
                onOpenShare={() => setShareModalVisible(true)}
                onOpenReview={() => setActiveTab('Review')}
              />
            )}
            {activeTab === 'Settings' && (
              <SettingsScreen
                theme={theme}
                onOpenReminders={() => setActiveTab('Reminders')}
              />
            )}
            {activeTab === 'Review' && (
              <ReviewScreen theme={theme} onBack={() => setActiveTab('Stats')} />
            )}
            {activeTab === 'Reminders' && (
              <RemindersScreen theme={theme} onBack={() => setActiveTab('Settings')} />
            )}
          </ScreenTransition>
        </View>
        <BottomTabBar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onQuickAdd={handleQuickAdd}
          theme={theme}
        />
        <BottomSheet
          visible={quickAddVisible}
          onClose={() => setQuickAddVisible(false)}
          theme={theme}
        >
          <View style={quickStyles.header}>
            <Title color={theme.text} style={quickStyles.sheetTitle}>
              Create new
            </Title>
            <Caption color={theme.textSecondary} style={quickStyles.sheetSub}>
              Add a task, habit, or milestone to your day.
            </Caption>
          </View>

          <View style={quickStyles.list}>
            {[
              {
                key: 'task',
                title: 'New Task',
                subtitle: 'One-off to-do with optional due time & goal',
                icon: <CheckCircle size={20} color={theme.info || theme.accent} weight="regular" />,
                iconBg: theme.infoSoft || theme.accentSoft,
                onPress: () => openTaskModal(null, format(new Date(), 'yyyy-MM-dd')),
              },
              {
                key: 'habit',
                title: 'New Habit',
                subtitle: 'Daily or weekly routine to build or break',
                icon: <Repeat size={20} color={theme.success} weight="regular" />,
                iconBg: theme.successSoft,
                onPress: () => openHabitModal(),
              },
              {
                key: 'goal',
                title: 'New Goal',
                subtitle: 'Longer-term target with milestones',
                icon: <Target size={20} color={theme.warning} weight="regular" />,
                iconBg: theme.warningSoft,
                onPress: () => openGoalModal(),
              },
            ].map((item) => (
              <PressableScale
                key={item.key}
                scaleTo={0.98}
                onPress={() => {
                  triggerHaptic('light');
                  setQuickAddVisible(false);
                  item.onPress();
                }}
                style={[
                  quickStyles.option,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <View style={[quickStyles.iconBadge, { backgroundColor: item.iconBg }]}>
                  {item.icon}
                </View>
                <View style={{ flex: 1 }}>
                  <Title color={theme.text} style={quickStyles.optionTitle}>
                    {item.title}
                  </Title>
                  <Body color={theme.textSecondary} style={quickStyles.optionSub}>
                    {item.subtitle}
                  </Body>
                </View>
                <View style={[quickStyles.chevronWrap, { backgroundColor: theme.surfaceMuted }]}>
                  <CaretRight size={14} color={theme.text} weight="bold" />
                </View>
              </PressableScale>
            ))}
          </View>
        </BottomSheet>
        <AddHabitModal visible={habitModal?.visible} onClose={closeHabitModal} theme={theme} habitId={habitModal?.habitId} />
        <AddTaskModal visible={taskModal?.visible} onClose={closeTaskModal} theme={theme} taskId={taskModal?.taskId} defaultDate={taskModal?.defaultDate} defaultGoalId={taskModal?.defaultGoalId} />
        <AddGoalModal visible={goalModal?.visible} onClose={closeGoalModal} theme={theme} goalId={goalModal?.goalId} />
        <CelebrationModal
          visible={celebration?.visible}
          title={celebration?.title}
          subtitle={celebration?.subtitle}
          badge={celebration?.badge}
          onShare={() => {
            dismissCelebration();
            setShareModalVisible(true);
          }}
          onClose={dismissCelebration}
          theme={theme}
        />
        <ShareInsightModal
          visible={shareModalVisible}
          onClose={() => setShareModalVisible(false)}
          theme={theme}
        />
        <PopupSheet theme={theme} />
      </View>
    );
  };

  return (
    <SafeAreaProvider>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      {renderContent()}
    </SafeAreaProvider>
  );
}

const quickStyles = StyleSheet.create({
  header: {
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  sheetSub: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  list: {
    gap: 10,
    paddingBottom: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  optionSub: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 1,
  },
  chevronWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
