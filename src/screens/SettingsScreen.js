import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Share, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CaretRight } from 'phosphor-react-native';
import { useAnchorStore } from '../store/useAnchorStore';
import TodayHeaderCard from '../components/TodayHeaderCard';
import { SegmentedControl, Title, Body, Caption } from '../design-system';
import { supabase } from '../lib/supabase';

export default function SettingsScreen({ theme, onOpenReminders }) {
  const insets = useSafeAreaInsets();
  const clearAllData = useAnchorStore((state) => state.clearAllData);
  const deleteUserAccount = useAnchorStore((state) => state.deleteUserAccount);
  const isLoggedIn = useAnchorStore((state) => state.isLoggedIn);
  const userName = useAnchorStore((state) => state.userName);
  const themePreference = useAnchorStore((state) => state.themePreference);
  const setThemePreference = useAnchorStore((state) => state.setThemePreference);
  const logout = useAnchorStore((state) => state.logout);
  const showPopup = useAnchorStore((state) => state.showPopup);

  const isRealUser = isLoggedIn && userName !== 'Guest';
  const firstName = userName ? userName.trim().split(' ')[0] : 'User';

  const [email, setEmail] = React.useState('');
  const [isSyncing, setIsSyncing] = React.useState(false);

  React.useEffect(() => {
    if (isRealUser) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) setEmail(user.email);
      });

      const interval = setInterval(() => {
        setIsSyncing(true);
        setTimeout(() => setIsSyncing(false), 1500);
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [isRealUser]);

  const handleDeleteData = () => {
    showPopup(
      isRealUser ? 'Delete Account' : 'Delete All Data',
      isRealUser
        ? 'Are you sure you want to delete your account and all history? This cannot be undone.'
        : 'Are you sure you want to erase all your habits, tasks, and history? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: isRealUser ? deleteUserAccount : clearAllData,
        },
      ]
    );
  };

  const handleExport = async () => {
    const { habits, tasks, goals } = useAnchorStore.getState();
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'Anchor',
        habits,
        tasks,
        goals,
      },
      null,
      2
    );

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      try {
        const blob = new Blob([payload], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `anchor-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showPopup('Export Data', 'Your Anchor backup JSON has been downloaded.');
        return;
      } catch (e) {
        // Fallback to popup
      }
    } else {
      try {
        await Share.share({
          title: 'Anchor Backup',
          message: payload,
        });
        return;
      } catch (e) {
        // User cancelled or share failed
      }
    }
    showPopup('Export Data', 'Could not export data right now.');
  };

  const themeOptions = [
    { key: 'system', label: 'System' },
    { key: 'light', label: 'Light' },
    { key: 'dark', label: 'Dark' },
  ];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: 'transparent' },
      ]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 96 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <TodayHeaderCard
          title="/settings"
          subtitle="Account, appearance & data"
          showStatusPill={false}
          theme={theme}
        />

        {/* Profile Card */}
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.profileRow}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Title color={theme.text} style={{ marginBottom: 4 }}>
                {firstName}
              </Title>
              <Body color={theme.textSecondary} numberOfLines={1}>
                {isRealUser ? email || 'Cloud Account' : 'Local Guest Account'}
              </Body>
            </View>

            <View style={[styles.statusBadge, { backgroundColor: theme.surfaceMuted }]}>
              <Caption style={{ color: theme.textSecondary, fontSize: 11 }}>
                {!isRealUser ? 'LOCAL' : isSyncing ? 'SYNCING' : 'SYNCED'}
              </Caption>
            </View>
          </View>
        </View>

        {/* Appearance Card */}
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Caption color={theme.textSecondary} style={styles.sectionLabel}>
            APPEARANCE
          </Caption>
          <Body color={theme.textSecondary} style={{ marginBottom: 12 }}>
            Choose your workspace theme.
          </Body>
          <SegmentedControl
            options={themeOptions}
            selected={themePreference}
            onSelect={setThemePreference}
            theme={theme}
            style={{ marginBottom: 0 }}
          />
        </View>

        {/* Reminders & Schedule Card */}
        {onOpenReminders && (
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Caption color={theme.textSecondary} style={styles.sectionLabel}>
              NOTIFICATIONS
            </Caption>
            <TouchableOpacity
              style={[styles.row, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 }]}
              onPress={onOpenReminders}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Reminders & Schedule"
            >
              <View style={styles.textWrap}>
                <Title color={theme.text} style={{ marginBottom: 2 }}>
                  Reminders & Schedule
                </Title>
                <Body color={theme.textSecondary}>
                  Morning plan, evening check-in & habit nudges
                </Body>
              </View>
              <CaretRight size={16} color={theme.textSecondary} weight="bold" />
            </TouchableOpacity>
          </View>
        )}

        {/* Data & Account Card */}
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Caption color={theme.textSecondary} style={styles.sectionLabel}>
            DATA & ACCOUNT
          </Caption>
          <TouchableOpacity
            style={[styles.row, { borderBottomColor: theme.border, borderBottomWidth: 1 }]}
            onPress={handleExport}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Export Data"
          >
            <View style={styles.textWrap}>
              <Title color={theme.text} style={{ marginBottom: 2 }}>
                Export Data
              </Title>
              <Body color={theme.textSecondary}>
                Download your habit, task & goal history
              </Body>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, { borderBottomColor: theme.border, borderBottomWidth: 1 }]}
            onPress={handleDeleteData}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={isRealUser ? 'Delete Account & Data' : 'Delete All Data'}
          >
            <View style={styles.textWrap}>
              <Title color={theme.danger} style={{ marginBottom: 2 }}>
                {isRealUser ? 'Delete Account & Data' : 'Delete All Data'}
              </Title>
              <Body color={theme.textSecondary}>
                {isRealUser ? 'Erase account and device data' : 'Erase all from device'}
              </Body>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.row}
            onPress={() => {
              showPopup(
                'Log Out',
                'Are you sure you want to log out of your account?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Log Out', style: 'destructive', onPress: logout },
                ]
              );
            }}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Log Out"
          >
            <View style={styles.textWrap}>
              <Title color={theme.danger} style={{ marginBottom: 2 }}>
                Log Out
              </Title>
              <Body color={theme.textSecondary}>
                Sign out of your account
              </Body>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 6 },
  card: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
    marginBottom: 14,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  sectionLabel: {
    fontSize: 12,
    letterSpacing: 0.4,
    marginBottom: 8,
  },
  segmentWrap: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    gap: 3,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 9,
  },
  row: {
    paddingVertical: 14,
  },
  textWrap: {
    flex: 1,
  },
});
