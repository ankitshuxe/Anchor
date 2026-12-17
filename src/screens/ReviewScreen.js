import React, { useMemo, useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format, subDays, startOfWeek } from 'date-fns';
import { CaretLeft, Check, Flame, Target, CheckCircle } from 'phosphor-react-native';
import { useAnchorStore } from '../store/useAnchorStore';
import {
  Title,
  Body,
  Caption,
  Heading,
  Button,
  SegmentedControl,
  FadeSlideIn,
  PressableScale,
  HELVETICA_FONT,
} from '../design-system';
import TodayHeaderCard from '../components/TodayHeaderCard';

const MOODS = [
  { key: 'focused', label: 'Focused' },
  { key: 'steady', label: 'Steady' },
  { key: 'reset', label: 'Need Reset' },
];

export default function ReviewScreen({ theme, onBack }) {
  const insets = useSafeAreaInsets();
  const tasks = useAnchorStore((state) => state.tasks);
  const habits = useAnchorStore((state) => state.habits);
  const goals = useAnchorStore((state) => state.goals);
  const reviews = useAnchorStore((state) => state.reviews || {});
  const saveReview = useAnchorStore((state) => state.saveReview);
  const showPopup = useAnchorStore((state) => state.showPopup);

  const [mode, setMode] = useState('Daily'); // 'Daily' | 'Weekly'
  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');
  const weekKey = `week-${format(startOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd')}`;
  const activeKey = mode === 'Daily' ? todayStr : weekKey;

  const existing = reviews[activeKey];
  const [mood, setMood] = useState(existing?.mood || 'steady');
  const [note, setNote] = useState(existing?.note || '');

  useEffect(() => {
    const entry = reviews[activeKey];
    setMood(entry?.mood || 'steady');
    setNote(entry?.note || '');
  }, [activeKey]);

  const metrics = useMemo(() => {
    if (mode === 'Daily') {
      const dayTasks = tasks.filter((t) => t.date === todayStr);
      const doneTasks = dayTasks.filter((t) => t.completed).length;
      const doneHabits = habits.filter((h) => (h.completions[todayStr] || 0) > 0).length;
      const activeGoals = goals.filter((g) => !g.completed).length;

      return [
        { label: 'TASKS', value: `${doneTasks}/${dayTasks.length}`, Icon: CheckCircle },
        { label: 'HABITS', value: `${doneHabits}/${habits.length}`, Icon: Flame },
        { label: 'GOALS', value: `${activeGoals}`, Icon: Target },
      ];
    }

    // Weekly (last 7 days)
    const weekDates = Array.from({ length: 7 }, (_, i) =>
      format(subDays(today, 6 - i), 'yyyy-MM-dd')
    );
    const weekTasks = tasks.filter((t) => weekDates.includes(t.date));
    const doneWeekTasks = weekTasks.filter((t) => t.completed).length;

    let habitChecks = 0;
    const totalPossible = habits.length * 7;
    habits.forEach((h) => {
      weekDates.forEach((d) => {
        if ((h.completions[d] || 0) > 0) habitChecks++;
      });
    });
    const habitRate = totalPossible > 0 ? Math.round((habitChecks / totalPossible) * 100) : 0;
    const bestStreak = habits.reduce((max, h) => Math.max(max, h.currentStreak || 0), 0);

    return [
      { label: 'TASKS DONE', value: `${doneWeekTasks}/${weekTasks.length}`, Icon: CheckCircle },
      { label: 'HABIT RATE', value: `${habitRate}%`, Icon: Flame },
      { label: 'STREAK', value: `${bestStreak}d`, Icon: Target },
    ];
  }, [mode, tasks, habits, goals, todayStr]);

  const recentEntries = useMemo(() => {
    return Object.entries(reviews)
      .sort((a, b) => new Date(b[1].updatedAt || 0) - new Date(a[1].updatedAt || 0))
      .slice(0, 5);
  }, [reviews]);

  const handleSave = () => {
    saveReview(activeKey, {
      mode: mode.toLowerCase(),
      mood,
      note: note.trim(),
    });
    showPopup('Review Saved', `Your ${mode.toLowerCase()} check-in has been recorded.`);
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
          title="/review"
          subtitle={
            mode === 'Daily'
              ? format(today, 'EEEE, d MMM')
              : '7-day rhythm & reflection'
          }
          showStatusPill={false}
          theme={theme}
        />

        <SegmentedControl
          options={['Daily', 'Weekly']}
          selected={mode}
          onSelect={setMode}
          theme={theme}
        />

        {/* Summary Grid */}
        <FadeSlideIn delay={30} offsetY={8}>
          <View style={styles.metricsRow}>
            {metrics.map((m) => {
              const IconComp = m.Icon;
              return (
                <View
                  key={m.label}
                  style={[
                    styles.metricCard,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <IconComp size={16} color={theme.primary} weight="regular" />
                  <Heading color={theme.text} style={styles.metricVal}>
                    {m.value}
                  </Heading>
                  <Caption color={theme.textSecondary} style={styles.metricLabel}>
                    {m.label}
                  </Caption>
                </View>
              );
            })}
          </View>
        </FadeSlideIn>

        {/* Check-in Card */}
        <FadeSlideIn delay={80} offsetY={10}>
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Caption color={theme.textSecondary} style={styles.sectionLabel}>
              HOW DID IT GO?
            </Caption>

            <View style={styles.moodRow}>
              {MOODS.map((m) => {
                const active = mood === m.key;
                return (
                  <PressableScale
                    key={m.key}
                    scaleTo={0.96}
                    onPress={() => setMood(m.key)}
                    style={[
                      styles.moodPill,
                      {
                        backgroundColor: active ? theme.primary : theme.surfaceMuted,
                      },
                    ]}
                  >
                    <Caption
                      color={active ? theme.primaryText : theme.text}
                      style={styles.moodText}
                    >
                      {m.label}
                    </Caption>
                  </PressableScale>
                );
              })}
            </View>

            <Caption color={theme.textSecondary} style={[styles.sectionLabel, { marginTop: 14 }]}>
              REFLECTION NOTE
            </Caption>
            <TextInput
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                },
              ]}
              placeholder={
                mode === 'Daily'
                  ? 'What went well today? What’s your focus tomorrow?'
                  : 'Biggest win this week? What needs adjustment?'
              }
              placeholderTextColor={theme.textSecondary}
              value={note}
              onChangeText={setNote}
              multiline
            />

            <Button
              title={existing ? 'Update Review' : 'Save Review'}
              onPress={handleSave}
              variant="primary"
              theme={theme}
              icon={<Check size={16} color={theme.primaryText} weight="bold" />}
              style={{ marginTop: 14 }}
            />
          </View>
        </FadeSlideIn>

        {/* Recent Reflections */}
        {recentEntries.length > 0 && (
          <FadeSlideIn delay={130} offsetY={12}>
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Caption color={theme.textSecondary} style={styles.sectionLabel}>
                RECENT REVIEWS
              </Caption>
              {recentEntries.map(([key, entry], idx) => (
                <View
                  key={key}
                  style={[
                    styles.historyRow,
                    idx < recentEntries.length - 1 && {
                      borderBottomColor: theme.border,
                      borderBottomWidth: StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <View style={styles.historyHeader}>
                    <Title color={theme.text} style={{ fontSize: 14 }}>
                      {key.startsWith('week-') ? `Week of ${key.slice(5)}` : key}
                    </Title>
                    <View style={[styles.tagPill, { backgroundColor: theme.surfaceMuted }]}>
                      <Caption color={theme.text} style={{ fontSize: 11, fontWeight: '600' }}>
                        {MOODS.find((m) => m.key === entry.mood)?.label || entry.mood}
                      </Caption>
                    </View>
                  </View>
                  {entry.note ? (
                    <Body color={theme.textSecondary} style={styles.historyNote}>
                      {entry.note}
                    </Body>
                  ) : null}
                </View>
              ))}
            </View>
          </FadeSlideIn>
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
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  metricCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    gap: 4,
  },
  metricVal: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '700',
    marginTop: 4,
  },
  metricLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 0.6,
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
    marginBottom: 10,
  },
  moodRow: {
    flexDirection: 'row',
    gap: 8,
  },
  moodPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodText: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    fontFamily: HELVETICA_FONT,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    lineHeight: 20,
    minHeight: 88,
    textAlignVertical: 'top',
  },
  historyRow: {
    paddingVertical: 12,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tagPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  historyNote: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
});
