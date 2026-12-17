import React, { useState, useMemo, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format, isSameDay } from 'date-fns';
import { sortTasks } from '../lib/taskSort';
import { Plus, Sparkle, ClockCounterClockwise } from 'phosphor-react-native';
import { useAnchorStore } from '../store/useAnchorStore';
import TodayHeaderCard from '../components/TodayHeaderCard';
import WeeklyCalendar from '../components/WeeklyCalendar';
import HabitCard from '../components/HabitCard';
import TaskCard from '../components/TaskCard';
import GoalCard from '../components/GoalCard';
import ItemDetailOverlay from '../components/ItemDetailOverlay';
import HabitDetailModal from '../components/HabitDetailModal';
import OverdueTriageSheet from '../components/OverdueTriageSheet';
import { Body, Caption, StaggeredItem } from '../design-system';

export default function HomeScreen({ theme }) {
  const insets = useSafeAreaInsets();
  const habits = useAnchorStore((state) => state.habits);
  const tasks = useAnchorStore((state) => state.tasks);
  const goals = useAnchorStore((state) => state.goals);
  const toggleCompletion = useAnchorStore((state) => state.toggleCompletion);
  const deleteHabit = useAnchorStore((state) => state.deleteHabit);
  const toggleTask = useAnchorStore((state) => state.toggleTask);
  const deleteTask = useAnchorStore((state) => state.deleteTask);
  const moveTaskToDate = useAnchorStore((state) => state.moveTaskToDate);
  const moveAllOverdueToToday = useAnchorStore((state) => state.moveAllOverdueToToday);
  const dropOverdueTasks = useAnchorStore((state) => state.dropOverdueTasks);
  const toggleGoalComplete = useAnchorStore((state) => state.toggleGoalComplete);
  const toggleGoalMilestone = useAnchorStore((state) => state.toggleGoalMilestone);
  const deleteGoal = useAnchorStore((state) => state.deleteGoal);
  const openHabitModal = useAnchorStore((state) => state.openHabitModal);
  const openTaskModal = useAnchorStore((state) => state.openTaskModal);
  const openGoalModal = useAnchorStore((state) => state.openGoalModal);

  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [selectedItem, setSelectedItem] = useState(null); // { type: 'task'|'habit'|'goal', id }
  const [statsHabitId, setStatsHabitId] = useState(null);
  const [triageVisible, setTriageVisible] = useState(false);
  const hasAutoPromptedTriage = useRef(false);

  const todayActualStr = format(new Date(), 'yyyy-MM-dd');
  const overdueTasks = useMemo(
    () =>
      sortTasks(
        tasks.filter((t) => !t.completed && t.date && t.date < todayActualStr)
      ),
    [tasks, todayActualStr]
  );

  useEffect(() => {
    if (!hasAutoPromptedTriage.current && overdueTasks.length > 0) {
      hasAutoPromptedTriage.current = true;
      setTriageVisible(true);
    }
  }, [overdueTasks.length]);

  const isTodaySelected = isSameDay(selectedDate, new Date());
  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const selectedDayIndex = selectedDate.getDay();

  const todaysHabits = useMemo(
    () =>
      habits.filter((h) => {
        if (!h.frequency || h.frequency.type === 'daily') return true;
        if (h.frequency.type === 'weekly' && h.frequency.days) {
          return h.frequency.days.includes(selectedDayIndex);
        }
        return true;
      }),
    [habits, selectedDayIndex]
  );

  const todaysTasks = useMemo(
    () => sortTasks(tasks.filter((t) => t.date === dateStr)),
    [tasks, dateStr]
  );

  const activeGoals = useMemo(
    () => goals.filter((g) => !g.completed),
    [goals]
  );

  const completedHabits = todaysHabits.filter(
    (h) => (h.completions[dateStr] || 0) > 0
  ).length;
  const completedTasks = todaysTasks.filter((t) => t.completed).length;

  const totalDaily = todaysHabits.length + todaysTasks.length;
  const completedDaily = completedHabits + completedTasks;

  const groupedTasks = useMemo(() => {
    const hasTimedTask = todaysTasks.some((t) => !!t.time);
    if (!hasTimedTask) return [{ label: null, items: todaysTasks }];
    const buckets = { Morning: [], Afternoon: [], Evening: [], Anytime: [] };
    todaysTasks.forEach((t) => {
      if (!t.time) {
        buckets.Anytime.push(t);
        return;
      }
      const hour = parseInt(t.time.split(':')[0], 10);
      if (Number.isNaN(hour)) {
        buckets.Anytime.push(t);
      } else if (hour < 12) {
        buckets.Morning.push(t);
      } else if (hour < 17) {
        buckets.Afternoon.push(t);
      } else {
        buckets.Evening.push(t);
      }
    });
    return Object.entries(buckets)
      .filter(([, items]) => items.length > 0)
      .map(([label, items]) => ({ label, items }));
  }, [todaysTasks]);

  const focusNudge = useMemo(() => {
    if (!isTodaySelected) return null;
    const streakHabit = todaysHabits.find(
      (h) => (h.currentStreak || 0) > 0 && (h.completions[dateStr] || 0) === 0
    );
    if (streakHabit) {
      return {
        type: 'habit',
        id: streakHabit.id,
        text: `Keep your ${streakHabit.currentStreak}d streak · ${streakHabit.name}`,
      };
    }
    const goalWithMs = activeGoals.find((g) =>
      (g.milestones || []).some((m) => !m.completed)
    );
    if (goalWithMs) {
      const nextMs = goalWithMs.milestones.find((m) => !m.completed);
      return {
        type: 'goal',
        id: goalWithMs.id,
        text: `Next milestone · ${nextMs.title}`,
      };
    }
    return null;
  }, [isTodaySelected, todaysHabits, activeGoals, dateStr]);

  const activeDetail = useMemo(() => {
    if (!selectedItem) return null;
    if (selectedItem.type === 'task') {
      const item = tasks.find((t) => t.id === selectedItem.id);
      if (!item) return null;
      const linkedGoal = item.goalId ? goals.find((g) => g.id === item.goalId) : null;
      return {
        type: 'task',
        item,
        isCompleted: !!item.completed,
        badgeLabel: 'Inbox',
        linkedGoal,
      };
    }
    if (selectedItem.type === 'habit') {
      const item = habits.find((h) => h.id === selectedItem.id);
      if (!item) return null;
      return {
        type: 'habit',
        item,
        isCompleted: (item.completions[dateStr] || 0) > 0,
        badgeLabel: item.goalType === 'break' ? 'Break habit' : 'Daily habit',
        linkedGoal: null,
      };
    }
    if (selectedItem.type === 'goal') {
      const item = goals.find((g) => g.id === selectedItem.id);
      if (!item) return null;
      return {
        type: 'goal',
        item,
        isCompleted: !!item.completed,
        badgeLabel: item.category || 'Goal',
        linkedGoal: null,
      };
    }
    return null;
  }, [selectedItem, tasks, habits, goals, dateStr]);

  return (
    <View style={[styles.container, { backgroundColor: 'transparent' }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: Math.max(insets.bottom, 16) + 96 },
        ]}
      >
        {/* Top Today Card */}
        <TodayHeaderCard
          title={isTodaySelected ? '/today' : `/${format(selectedDate, 'EEE').toLowerCase()}`}
          subtitle={format(selectedDate, 'EEEE, d MMM')}
          completedCount={completedDaily}
          totalCount={totalDaily}
          onPress={() => setSelectedDate(new Date())}
          theme={theme}
        />

        {/* Interactive Weekly Calendar Strip */}
        <WeeklyCalendar
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          theme={theme}
        />

        {/* Smart Focus Nudge */}
        {focusNudge ? (
          <TouchableOpacity
            style={[
              styles.nudgeCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            onPress={() => setSelectedItem({ type: focusNudge.type, id: focusNudge.id })}
            activeOpacity={0.75}
          >
            <View style={[styles.nudgeIcon, { backgroundColor: theme.accentSoft }]}>
              <Sparkle size={14} color={theme.primary} weight="fill" />
            </View>
            <Body color={theme.text} style={styles.nudgeText} numberOfLines={1}>
              {focusNudge.text}
            </Body>
          </TouchableOpacity>
        ) : null}

        {/* Overdue Triage Banner */}
        {isTodaySelected && overdueTasks.length > 0 && (
          <TouchableOpacity
            onPress={() => setTriageVisible(true)}
            activeOpacity={0.8}
            style={[
              styles.nudgeCard,
              { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
            ]}
          >
            <View style={[styles.nudgeIcon, { backgroundColor: theme.background }]}>
              <ClockCounterClockwise size={14} color={theme.text} weight="bold" />
            </View>
            <Body color={theme.text} style={styles.nudgeText} numberOfLines={1}>
              {overdueTasks.length} unfinished {overdueTasks.length === 1 ? 'task' : 'tasks'} from earlier · Review
            </Body>
          </TouchableOpacity>
        )}

        {/* Tasks Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Body color={theme.text} style={styles.sectionTitle}>
              <Text style={{ color: theme.primary }}>/</Text>tasks-{completedTasks}/{todaysTasks.length}
            </Body>
            <TouchableOpacity
              onPress={() => openTaskModal(null, dateStr)}
              style={[
                styles.miniAddBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
              activeOpacity={0.7}
              accessibilityLabel="Add task"
            >
              <Plus size={14} color={theme.text} weight="bold" />
            </TouchableOpacity>
          </View>

          {todaysTasks.length > 0 ? (
            groupedTasks.map((group) => (
              <View key={group.label || 'all'} style={styles.taskGroup}>
                {group.label ? (
                  <Caption color={theme.textSecondary} style={styles.groupLabel}>
                    {group.label}
                  </Caption>
                ) : null}
                {group.items.map((task, idx) => {
                  const linkedGoal = task.goalId
                    ? goals.find((g) => g.id === task.goalId)
                    : null;
                  return (
                    <StaggeredItem key={task.id} index={idx}>
                      <TaskCard
                        task={task}
                        goalTitle={linkedGoal?.title}
                        theme={theme}
                        onToggle={toggleTask}
                        onPressBody={(id) => setSelectedItem({ type: 'task', id })}
                        onLongPress={(id) => setSelectedItem({ type: 'task', id })}
                      />
                    </StaggeredItem>
                  );
                })}
              </View>
            ))
          ) : (
            <TouchableOpacity
              onPress={() => openTaskModal(null, dateStr)}
              style={[
                styles.emptyCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
              activeOpacity={0.7}
            >
              <Body color={theme.textSecondary} style={styles.emptyText}>
                No tasks for today. Tap + to add one.
              </Body>
            </TouchableOpacity>
          )}
        </View>

        {/* Habits Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Body color={theme.text} style={styles.sectionTitle}>
              <Text style={{ color: theme.primary }}>/</Text>habits-{completedHabits}/{todaysHabits.length}
            </Body>
            <TouchableOpacity
              onPress={() => openHabitModal()}
              style={[
                styles.miniAddBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
              activeOpacity={0.7}
              accessibilityLabel="Add habit"
            >
              <Plus size={14} color={theme.text} weight="bold" />
            </TouchableOpacity>
          </View>

          {todaysHabits.length > 0 ? (
            todaysHabits.map((habit, idx) => (
              <StaggeredItem key={habit.id} index={idx}>
                <HabitCard
                  habit={habit}
                  theme={theme}
                  dateStr={dateStr}
                  onToggle={(id) => toggleCompletion(id, dateStr)}
                  onPressBody={(id) => setSelectedItem({ type: 'habit', id })}
                  onLongPress={(id) => setSelectedItem({ type: 'habit', id })}
                />
              </StaggeredItem>
            ))
          ) : (
            <TouchableOpacity
              onPress={() => openHabitModal()}
              style={[
                styles.emptyCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
              activeOpacity={0.7}
            >
              <Body color={theme.textSecondary} style={styles.emptyText}>
                No habits scheduled today. Tap + to add one.
              </Body>
            </TouchableOpacity>
          )}
        </View>

        {/* Active Goals Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Body color={theme.text} style={styles.sectionTitle}>
              <Text style={{ color: theme.primary }}>/</Text>goals-{activeGoals.length}
            </Body>
            <TouchableOpacity
              onPress={() => openGoalModal()}
              style={[
                styles.miniAddBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
              activeOpacity={0.7}
              accessibilityLabel="Add goal"
            >
              <Plus size={14} color={theme.text} weight="bold" />
            </TouchableOpacity>
          </View>

          {activeGoals.length > 0 ? (
            activeGoals.map((goal, idx) => (
              <StaggeredItem key={goal.id} index={idx}>
                <GoalCard
                  goal={goal}
                  linkedTasksCount={tasks.filter((t) => t.goalId === goal.id).length}
                  theme={theme}
                  onToggleComplete={toggleGoalComplete}
                  onPressBody={(id) => setSelectedItem({ type: 'goal', id })}
                />
              </StaggeredItem>
            ))
          ) : (
            <TouchableOpacity
              onPress={() => openGoalModal()}
              style={[
                styles.emptyCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
              activeOpacity={0.7}
            >
              <Body color={theme.textSecondary} style={styles.emptyText}>
                No active goals. Tap + to set a goal.
              </Body>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      <ItemDetailOverlay
        visible={!!activeDetail}
        onClose={() => setSelectedItem(null)}
        item={activeDetail?.item}
        type={activeDetail?.type}
        isCompleted={!!activeDetail?.isCompleted}
        badgeLabel={activeDetail?.badgeLabel}
        linkedGoal={activeDetail?.linkedGoal}
        onToggleDone={() => {
          if (!activeDetail) return;
          if (activeDetail.type === 'task') toggleTask(activeDetail.item.id);
          if (activeDetail.type === 'habit')
            toggleCompletion(activeDetail.item.id, dateStr);
          if (activeDetail.type === 'goal') toggleGoalComplete(activeDetail.item.id);
        }}
        onEdit={() => {
          if (!activeDetail) return;
          if (activeDetail.type === 'task')
            openTaskModal(activeDetail.item.id, activeDetail.item.date);
          if (activeDetail.type === 'habit') openHabitModal(activeDetail.item.id);
          if (activeDetail.type === 'goal') openGoalModal(activeDetail.item.id);
        }}
        onDelete={() => {
          if (!activeDetail) return;
          if (activeDetail.type === 'task') deleteTask(activeDetail.item.id);
          if (activeDetail.type === 'habit') deleteHabit(activeDetail.item.id);
          if (activeDetail.type === 'goal') deleteGoal(activeDetail.item.id);
        }}
        onToggleMilestone={toggleGoalMilestone}
        onAddGoalTask={(gId) => openTaskModal(null, dateStr, gId)}
        onViewHabitStats={(id) => setStatsHabitId(id)}
        theme={theme}
      />

      <HabitDetailModal
        visible={!!statsHabitId}
        onClose={() => setStatsHabitId(null)}
        habitId={statsHabitId}
        theme={theme}
      />

      <OverdueTriageSheet
        visible={triageVisible}
        onClose={() => setTriageVisible(false)}
        overdueTasks={overdueTasks}
        todayStr={todayActualStr}
        onMoveToDate={moveTaskToDate}
        onDropTask={deleteTask}
        onMoveAllToToday={() => moveAllOverdueToToday(todayActualStr)}
        onDropAll={() => dropOverdueTasks(todayActualStr)}
        theme={theme}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 6,
  },
  section: {
    marginBottom: 20,
  },
  nudgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 18,
  },
  nudgeIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nudgeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  taskGroup: {
    marginBottom: 4,
  },
  groupLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 4,
    paddingHorizontal: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
    letterSpacing: -0.3,
    fontVariant: ['tabular-nums'],
  },
  miniAddBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 19,
  },
});
