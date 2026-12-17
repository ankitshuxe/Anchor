import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { CaretLeft, Sun, Moon, Repeat, Clock } from 'phosphor-react-native';
import { useAnchorStore } from '../store/useAnchorStore';
import {
  Title,
  Body,
  Caption,
  Toggle,
  FadeSlideIn,
} from '../design-system';
import TodayHeaderCard from '../components/TodayHeaderCard';
import { IconMap } from '../components/IconMap';

export default function RemindersScreen({ theme, onBack }) {
  const insets = useSafeAreaInsets();
  const habits = useAnchorStore((state) => state.habits);
  const updateHabit = useAnchorStore((state) => state.updateHabit);
  const reminderSettings = useAnchorStore((state) => state.reminderSettings);
  const updateReminderSettings = useAnchorStore((state) => state.updateReminderSettings);

  // target: null | { type: 'morning' } | { type: 'evening' } | { type: 'habit', id: string }
  const [pickerTarget, setPickerTarget] = useState(null);

  const getPickerDate = () => {
    if (!pickerTarget) return new Date();
    if (pickerTarget.type === 'morning') {
      return new Date(reminderSettings?.morningTime || Date.now());
    }
    if (pickerTarget.type === 'evening') {
      return new Date(reminderSettings?.eveningTime || Date.now());
    }
    const h = habits.find((item) => item.id === pickerTarget.id);
    return new Date(h?.reminderTime || new Date().setHours(9, 0, 0, 0));
  };

  const handleTimeChange = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setPickerTarget(null);
    }
    if (!selectedDate || !pickerTarget) return;

    const iso = selectedDate.toISOString();
    if (pickerTarget.type === 'morning') {
      updateReminderSettings({ morningTime: iso, morningEnabled: true });
    } else if (pickerTarget.type === 'evening') {
      updateReminderSettings({ eveningTime: iso, eveningEnabled: true });
    } else if (pickerTarget.type === 'habit') {
      updateHabit(pickerTarget.id, { reminderTime: iso });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: 'transparent' }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: Math.max(insets.bottom, 16) + 96 },
        ]}
      >
        {onBack && (
          <TouchableOpacity
            onPress={onBack}
            style={[styles.backBtn, { backgroundColor: theme.surfaceMuted }]}
            activeOpacity={0.75}
          >
            <CaretLeft size={16} color={theme.text} weight="bold" />
            <Caption color={theme.text} style={styles.backText}>
              Back
            </Caption>
          </TouchableOpacity>
        )}

        <TodayHeaderCard
          title="/reminders"
          subtitle="Daily check-ins & habit nudges"
          showStatusPill={false}
          theme={theme}
        />

        {/* Daily Rhythm Card */}
        <FadeSlideIn delay={30} offsetY={8}>
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Caption color={theme.textSecondary} style={styles.sectionLabel}>
              DAILY RHYTHM
            </Caption>

            {/* Morning Plan */}
            <View
              style={[
                styles.row,
                { borderBottomColor: theme.border, borderBottomWidth: StyleSheet.hairlineWidth },
              ]}
            >
              <View style={[styles.iconBadge, { backgroundColor: theme.surfaceMuted }]}>
                <Sun size={16} color={theme.primary} weight="regular" />
              </View>
              <View style={{ flex: 1 }}>
                <Title color={theme.text} style={styles.rowTitle}>
                  Morning Plan
                </Title>
                <Body color={theme.textSecondary} style={styles.rowSub}>
                  Nudge to review today’s tasks & habits
                </Body>
              </View>
              <TouchableOpacity
                onPress={() => setPickerTarget({ type: 'morning' })}
                style={[styles.timePill, { backgroundColor: theme.surfaceMuted }]}
                activeOpacity={0.75}
              >
                <Clock size={12} color={theme.text} weight="regular" />
                <Caption color={theme.text} style={styles.timeText}>
                  {format(new Date(reminderSettings?.morningTime || Date.now()), 'h:mm a')}
                </Caption>
              </TouchableOpacity>
              <Toggle
                value={!!reminderSettings?.morningEnabled}
                onValueChange={(val) => updateReminderSettings({ morningEnabled: val })}
                theme={theme}
              />
            </View>

            {/* Evening Check-in */}
            <View style={styles.row}>
              <View style={[styles.iconBadge, { backgroundColor: theme.surfaceMuted }]}>
                <Moon size={16} color={theme.primary} weight="regular" />
              </View>
              <View style={{ flex: 1 }}>
                <Title color={theme.text} style={styles.rowTitle}>
                  Evening Check-in
                </Title>
                <Body color={theme.textSecondary} style={styles.rowSub}>
                  Reminder to wrap up & log habits
                </Body>
              </View>
              <TouchableOpacity
                onPress={() => setPickerTarget({ type: 'evening' })}
                style={[styles.timePill, { backgroundColor: theme.surfaceMuted }]}
                activeOpacity={0.75}
              >
                <Clock size={12} color={theme.text} weight="regular" />
                <Caption color={theme.text} style={styles.timeText}>
                  {format(new Date(reminderSettings?.eveningTime || Date.now()), 'h:mm a')}
                </Caption>
              </TouchableOpacity>
              <Toggle
                value={!!reminderSettings?.eveningEnabled}
                onValueChange={(val) => updateReminderSettings({ eveningEnabled: val })}
                theme={theme}
              />
            </View>
          </View>
        </FadeSlideIn>

        {/* Per-Habit Reminders */}
        <FadeSlideIn delay={80} offsetY={10}>
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Caption color={theme.textSecondary} style={styles.sectionLabel}>
              HABIT REMINDERS
            </Caption>

            {habits.length === 0 ? (
              <Body color={theme.textSecondary} style={{ fontSize: 13 }}>
                No habits yet. Add a habit to configure its reminder time.
              </Body>
            ) : (
              habits.map((h, idx) => {
                const HabitIcon = (h.icon && IconMap[h.icon]) || Repeat;
                const enabled = !!h.reminderTime;
                return (
                  <View
                    key={h.id}
                    style={[
                      styles.row,
                      idx < habits.length - 1 && {
                        borderBottomColor: theme.border,
                        borderBottomWidth: StyleSheet.hairlineWidth,
                      },
                    ]}
                  >
                    <View style={[styles.iconBadge, { backgroundColor: theme.surfaceMuted }]}>
                      <HabitIcon size={16} color={theme.primary} weight="regular" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Title color={theme.text} style={styles.rowTitle} numberOfLines={1}>
                        {h.name}
                      </Title>
                      <Body color={theme.textSecondary} style={styles.rowSub}>
                        {enabled
                          ? `Daily at ${format(new Date(h.reminderTime), 'h:mm a')}`
                          : 'Off'}
                      </Body>
                    </View>
                    {enabled && (
                      <TouchableOpacity
                        onPress={() => setPickerTarget({ type: 'habit', id: h.id })}
                        style={[styles.timePill, { backgroundColor: theme.surfaceMuted }]}
                        activeOpacity={0.75}
                      >
                        <Caption color={theme.text} style={styles.timeText}>
                          Edit
                        </Caption>
                      </TouchableOpacity>
                    )}
                    <Toggle
                      value={enabled}
                      onValueChange={(val) => {
                        if (val) {
                          const defaultTime = new Date();
                          defaultTime.setHours(9, 0, 0, 0);
                          updateHabit(h.id, { reminderTime: defaultTime.toISOString() });
                        } else {
                          updateHabit(h.id, { reminderTime: null });
                        }
                      }}
                      theme={theme}
                    />
                  </View>
                );
              })
            )}
          </View>
        </FadeSlideIn>

        {pickerTarget && Platform.OS !== 'web' && (
          <DateTimePicker
            value={getPickerDate()}
            mode="time"
            display="default"
            onChange={handleTimeChange}
            onDismiss={() => setPickerTarget(null)}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 6 },
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    marginBottom: 8,
  },
  backText: {
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 10,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 12,
    marginTop: 1,
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  timeText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
});
