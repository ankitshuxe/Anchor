import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme, View, DeviceEventEmitter, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { CheckCircle, Repeat, Target } from 'phosphor-react-native';
import { FadeSlideIn } from './src/theme/motion';
import HomeScreen from './src/screens/HomeScreen';
import TasksScreen from './src/screens/TasksScreen';
import HabitsScreen from './src/screens/HabitsScreen';
import GoalsScreen from './src/screens/GoalsScreen';
import StatsScreen from './src/screens/StatsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import SplashScreen from './src/screens/SplashScreen';
import TopNavBar from './src/components/TopNavBar';
import AtmosphericGradient from './src/components/AtmosphericGradient';
import BottomTabBar from './src/components/BottomTabBar';
import BottomSheet from './src/components/BottomSheet';
import { Title, Body } from './src/components/Typography';
import AddHabitModal from './src/components/AddHabitModal';
import AddTaskModal from './src/components/AddTaskModal';
import AddGoalModal from './src/components/AddGoalModal';
import PopupSheet from './src/components/PopupSheet';
import CelebrationModal from './src/components/CelebrationModal';
import ShareInsightModal from './src/components/ShareInsightModal';
import { TouchableOpacity, StyleSheet } from 'react-native';
import LoginScreen from './src/screens/LoginScreen';
import { colors } from './src/theme/colors';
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
  const theme = colors[activeScheme] || colors.light;
  const isDarkMode = activeScheme === 'dark';
  
  const hasHabits = useAnchorStore((state) => state.habits.length > 0);
  const isLoggedIn = useAnchorStore((state) => state.isLoggedIn);
  const setLoggedIn = useAnchorStore((state) => state.setLoggedIn);
  const hasSeenOnboarding = useAnchorStore((state) => state.hasSeenOnboarding);
  const setHasSeenOnboarding = useAnchorStore((state) => state.setHasSeenOnboarding);
  
  const [isReady, setIsReady] = useState(false);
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

  if (!isReady) {
    return (
      <SafeAreaProvider>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <SplashScreen theme={theme} />
      </SafeAreaProvider>
    );
  }

  if (!isLoggedIn) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, backgroundColor: theme.background }}>
          <StatusBar style={isDarkMode ? 'light' : 'dark'} />
          <LoginScreen theme={theme} />
          <PopupSheet theme={theme} />
        </View>
      </SafeAreaProvider>
    );
  }

  if (!hasSeenOnboarding) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, backgroundColor: theme.background }}>
          <StatusBar style={isDarkMode ? 'light' : 'dark'} />
          <WelcomeScreen theme={theme} onStart={() => {
            setHasSeenOnboarding(true);
            openHabitModal(); // Open modal right away to add first habit
          }} />
          <AddHabitModal visible={habitModal?.visible} onClose={closeHabitModal} theme={theme} habitId={habitModal?.habitId} />
          <PopupSheet theme={theme} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: theme.navDockBg }}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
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
          <FadeSlideIn key={activeTab} offsetY={6} duration={180} style={{ flex: 1 }}>
            {activeTab === 'Home' && <HomeScreen theme={theme} />}
            {activeTab === 'Tasks' && <TasksScreen theme={theme} />}
            {activeTab === 'Habits' && <HabitsScreen theme={theme} />}
            {activeTab === 'Goals' && <GoalsScreen theme={theme} />}
            {activeTab === 'Stats' && (
              <StatsScreen theme={theme} onOpenShare={() => setShareModalVisible(true)} />
            )}
            {activeTab === 'Settings' && <SettingsScreen theme={theme} />}
          </FadeSlideIn>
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
          <Title color={theme.text} style={{ fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.4, marginBottom: 14 }}>
            Create new
          </Title>
          <View style={{ gap: 10, paddingBottom: 8 }}>
            <TouchableOpacity
              style={[quickStyles.option, { backgroundColor: theme.surface, borderColor: theme.border }]}
              onPress={() => {
                setQuickAddVisible(false);
                openTaskModal(null, format(new Date(), 'yyyy-MM-dd'));
              }}
              activeOpacity={0.75}
            >
              <CheckCircle size={20} color={theme.primary} weight="duotone" />
              <View style={{ flex: 1 }}>
                <Title color={theme.text} style={{ fontSize: 15 }}>New Task</Title>
                <Body color={theme.textSecondary} style={{ fontSize: 12 }}>One-off to-do with optional due time & goal</Body>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[quickStyles.option, { backgroundColor: theme.surface, borderColor: theme.border }]}
              onPress={() => {
                setQuickAddVisible(false);
                openHabitModal();
              }}
              activeOpacity={0.75}
            >
              <Repeat size={20} color={theme.success} weight="duotone" />
              <View style={{ flex: 1 }}>
                <Title color={theme.text} style={{ fontSize: 15 }}>New Habit</Title>
                <Body color={theme.textSecondary} style={{ fontSize: 12 }}>Daily or weekly routine to build or break</Body>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[quickStyles.option, { backgroundColor: theme.surface, borderColor: theme.border }]}
              onPress={() => {
                setQuickAddVisible(false);
                openGoalModal();
              }}
              activeOpacity={0.75}
            >
              <Target size={20} color={theme.warning} weight="duotone" />
              <View style={{ flex: 1 }}>
                <Title color={theme.text} style={{ fontSize: 15 }}>New Goal</Title>
                <Body color={theme.textSecondary} style={{ fontSize: 12 }}>Longer-term target with milestones</Body>
              </View>
            </TouchableOpacity>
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
    </SafeAreaProvider>
  );
}

const quickStyles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
});
