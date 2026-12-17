import React, { useMemo } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { subDays, format } from 'date-fns';
import { ShareNetwork, CaretRight } from 'phosphor-react-native';
import { useAnchorStore } from '../store/useAnchorStore';
import TodayHeaderCard from '../components/TodayHeaderCard';
import HabitDetailModal from '../components/HabitDetailModal';
import { Heading, Title, Body, Caption, FadeSlideIn, PressableScale } from '../design-system';

export default function StatsScreen({ theme, onOpenShare, onOpenReview }) {
  const [selectedDetailHabitId, setSelectedDetailHabitId] = React.useState(null);
  const insets = useSafeAreaInsets();
  const habits = useAnchorStore((state) => state.habits);
  const tasks = useAnchorStore((state) => state.tasks);
  const goals = useAnchorStore((state) => state.goals);

  const totalCompletions = habits.reduce((acc, h) => acc + (h.totalCompletions || 0), 0);
  const bestStreak = Math.max(...habits.map((h) => h.bestStreak || 0), 0);
  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const completedGoalsCount = goals.filter((g) => g.completed).length;

  const last7Days = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }).map((_, i) => {
      const d = subDays(today, 6 - i);
      const str = format(d, 'yyyy-MM-dd');
      const done = habits.filter((h) => (h.completions[str] || 0) > 0).length;
      const pct = habits.length > 0 ? done / habits.length : 0;
      return {
        label: format(d, 'EEEEE'),
        str,
        done,
        pct,
        isToday: i === 6,
      };
    });
  }, [habits]);

  const weeklyRate = useMemo(() => {
    if (habits.length === 0) return 0;
    const sum = last7Days.reduce((acc, d) => acc + d.pct, 0);
    return Math.round((sum / 7) * 100);
  }, [last7Days, habits.length]);

  return (
    <View style={[styles.container, { backgroundColor: 'transparent' }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: Math.max(insets.bottom, 16) + 96 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <TodayHeaderCard
          title="/progress"
          subtitle="Tasks, habits & goals"
          showStatusPill={false}
          theme={theme}
        />

        {onOpenShare && (
          <PressableScale
            onPress={onOpenShare}
            scaleTo={0.97}
            style={[
              styles.shareBanner,
              { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Share progress insights"
          >
            <View style={{ flex: 1 }}>
              <Title color={theme.text} style={{ fontSize: 15 }}>
                Shareable Insights
              </Title>
              <Body color={theme.textSecondary} style={{ fontSize: 12 }}>
                Export your streak & weekly rhythm snapshot
              </Body>
            </View>
            <View style={[styles.shareIconWrap, { backgroundColor: theme.primary }]}>
              <ShareNetwork size={17} color={theme.primaryText} weight="bold" />
            </View>
          </PressableScale>
        )}

        {onOpenReview && (
          <PressableScale
            onPress={onOpenReview}
            scaleTo={0.97}
            style={[
              styles.shareBanner,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Open daily and weekly review"
          >
            <View style={{ flex: 1 }}>
              <Title color={theme.text} style={{ fontSize: 15 }}>
                Daily & Weekly Review
              </Title>
              <Body color={theme.textSecondary} style={{ fontSize: 12 }}>
                Check your rhythm & save a quick reflection
              </Body>
            </View>
            <View style={[styles.shareIconWrap, { backgroundColor: theme.surfaceMuted }]}>
              <CaretRight size={17} color={theme.text} weight="bold" />
            </View>
          </PressableScale>
        )}

        {/* Summary Grid */}
        <FadeSlideIn delay={30} offsetY={8}>
          <View style={styles.gridRow}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Caption color={theme.textSecondary} style={{ marginBottom: 6, fontSize: 11 }}>
              BEST STREAK
            </Caption>
            <Heading color={theme.text} style={styles.statValue}>
              {bestStreak}d
            </Heading>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Caption color={theme.textSecondary} style={{ marginBottom: 6, fontSize: 11 }}>
              7-DAY HABIT RATE
            </Caption>
            <Heading color={theme.text} style={styles.statValue}>
              {weeklyRate}%
            </Heading>
          </View>
        </View>

        <View style={[styles.gridRow, { marginBottom: 14 }]}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Caption color={theme.textSecondary} style={{ marginBottom: 6, fontSize: 11 }}>
              TASKS DONE
            </Caption>
            <Heading color={theme.text} style={styles.statValue}>
              {completedTasksCount}
              <Body color={theme.textSecondary}>/{tasks.length}</Body>
            </Heading>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Caption color={theme.textSecondary} style={{ marginBottom: 6, fontSize: 11 }}>
              GOALS ACHIEVED
            </Caption>
            <Heading color={theme.text} style={styles.statValue}>
              {completedGoalsCount}
              <Body color={theme.textSecondary}>/{goals.length}</Body>
            </Heading>
          </View>
        </View>
        </FadeSlideIn>

        {/* 7-Day Rhythm */}
        <FadeSlideIn delay={90} offsetY={10}>
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <Title color={theme.text}>7-day habit rhythm</Title>
            <Caption color={theme.textSecondary} style={{ fontSize: 11 }}>
              {totalCompletions} TOTAL
            </Caption>
          </View>
          <View style={styles.barsRow}>
            {last7Days.map((day) => (
              <View key={day.str} style={styles.barCol}>
                <View style={[styles.barTrack, { backgroundColor: theme.surfaceMuted }]}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${Math.max(day.pct * 100, day.done > 0 ? 18 : 6)}%`,
                        backgroundColor: day.isToday
                          ? theme.primary
                          : day.done > 0
                          ? theme.accentLight
                          : theme.border,
                      },
                    ]}
                  />
                </View>
                <Caption
                  style={{
                    color: day.isToday ? theme.text : theme.textSecondary,
                    marginTop: 8,
                    fontSize: 11,
                  }}
                >
                  {day.label}
                </Caption>
              </View>
            ))}
          </View>
        </View>
        </FadeSlideIn>

        {/* Habit Performance */}
        <FadeSlideIn delay={150} offsetY={10}>
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <Title color={theme.text}>Habit performance</Title>
            <Caption color={theme.textSecondary} style={{ fontSize: 11 }}>
              {habits.length} TOTAL
            </Caption>
          </View>

          {habits.length > 0 ? (
            habits.map((habit, idx) => {
              const streak = habit.currentStreak || 0;
              const isBreak = habit.goalType === 'break';

              return (
                <TouchableOpacity
                  key={habit.id}
                  style={[
                    styles.habitRow,
                    idx < habits.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: theme.border,
                    },
                  ]}
                  onPress={() => setSelectedDetailHabitId(habit.id)}
                  activeOpacity={0.7}
                >
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Title
                      color={isBreak ? theme.danger : theme.text}
                      style={{ marginBottom: 2, fontSize: 14 }}
                      numberOfLines={1}
                    >
                      {habit.name}
                    </Title>
                    <Body color={theme.textSecondary} style={{ fontSize: 12 }}>
                      {isBreak ? 'break' : 'build'} · {habit.totalCompletions || 0} total
                    </Body>
                  </View>

                  <Caption style={{ color: theme.textSecondary, fontSize: 12 }}>
                    {streak}d streak
                  </Caption>
                </TouchableOpacity>
              );
            })
          ) : (
            <Body color={theme.textSecondary} style={{ paddingVertical: 12 }}>
              Add your first habit to start tracking progress.
            </Body>
          )}
        </View>
        </FadeSlideIn>
      </ScrollView>

      <HabitDetailModal
        visible={!!selectedDetailHabitId}
        onClose={() => setSelectedDetailHabitId(null)}
        habitId={selectedDetailHabitId}
        theme={theme}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 6 },
  shareBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 14,
    gap: 12,
  },
  shareIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statCard: {
    flex: 1,
    padding: 18,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  statValue: {
    fontSize: 24,
    lineHeight: 28,
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 110,
    paddingTop: 8,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
  },
  barTrack: {
    width: 14,
    height: 76,
    borderRadius: 7,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 7,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
  },
});
