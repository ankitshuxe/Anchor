import React, { useState, useMemo } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus } from 'phosphor-react-native';
import { useAnchorStore } from '../store/useAnchorStore';
import TodayHeaderCard from '../components/TodayHeaderCard';
import { FilterPills, EmptyState, Body, Caption, StaggeredItem, PressableScale, triggerHaptic } from '../design-system';
import GoalCard from '../components/GoalCard';
import ItemDetailOverlay from '../components/ItemDetailOverlay';

export default function GoalsScreen({ theme }) {
  const insets = useSafeAreaInsets();
  const goals = useAnchorStore((state) => state.goals);
  const tasks = useAnchorStore((state) => state.tasks);
  const openGoalModal = useAnchorStore((state) => state.openGoalModal);
  const openTaskModal = useAnchorStore((state) => state.openTaskModal);
  const deleteGoal = useAnchorStore((state) => state.deleteGoal);
  const toggleGoalComplete = useAnchorStore((state) => state.toggleGoalComplete);
  const toggleGoalMilestone = useAnchorStore((state) => state.toggleGoalMilestone);

  const [filter, setFilter] = useState('active'); // 'active' | 'completed' | 'all'
  const [selectedGoalId, setSelectedGoalId] = useState(null);

  const completedGoalsCount = goals.filter((g) => g.completed).length;

  const filteredGoals = useMemo(() => {
    if (filter === 'active') return goals.filter((g) => !g.completed);
    if (filter === 'completed') return goals.filter((g) => g.completed);
    return goals;
  }, [goals, filter]);

  const selectedGoal = useMemo(
    () => goals.find((g) => g.id === selectedGoalId) || null,
    [goals, selectedGoalId]
  );

  return (
    <View style={[styles.container, { backgroundColor: 'transparent' }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: Math.max(insets.bottom, 16) + 96 },
        ]}
      >
        <TodayHeaderCard
          title="/goals"
          subtitle={`${completedGoalsCount} of ${goals.length} achieved`}
          completedCount={completedGoalsCount}
          totalCount={goals.length}
          onPress={() =>
            setFilter((prev) =>
              prev === 'active' ? 'completed' : prev === 'completed' ? 'all' : 'active'
            )
          }
          theme={theme}
        />

        {/* Filter Pills */}
        <FilterPills
          options={[
            { key: 'active', label: `Active (${goals.length - completedGoalsCount})` },
            { key: 'completed', label: `Completed (${completedGoalsCount})` },
            { key: 'all', label: `All (${goals.length})` },
          ]}
          selected={filter}
          onSelect={setFilter}
          theme={theme}
        />

        {/* Goals List */}
        {filteredGoals.length > 0 ? (
          filteredGoals.map((goal, idx) => (
            <StaggeredItem key={goal.id} index={idx}>
              <GoalCard
                goal={goal}
                linkedTasksCount={tasks.filter((t) => t.goalId === goal.id).length}
                theme={theme}
                onToggleComplete={toggleGoalComplete}
                onPressBody={setSelectedGoalId}
              />
            </StaggeredItem>
          ))
        ) : (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <EmptyState
              type="goals"
              title={filter === 'completed' ? 'No achieved goals yet' : 'Set a meaningful goal'}
              subtitle={
                filter === 'completed'
                  ? 'Complete milestones on your active goals to see them here.'
                  : 'Break big ambitions into clear milestones and daily habits.'
              }
              theme={theme}
            />
          </View>
        )}

        <PressableScale
          style={[
            styles.addRow,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
          scaleTo={0.98}
          onPress={() => {
            triggerHaptic('light');
            openGoalModal();
          }}
        >
          <Plus size={15} color={theme.primary} weight="bold" />
          <Body color={theme.primary} style={{ fontWeight: '600', fontSize: 14 }}>
            Add new goal
          </Body>
        </PressableScale>
      </ScrollView>

      <ItemDetailOverlay
        visible={!!selectedGoal}
        onClose={() => setSelectedGoalId(null)}
        item={selectedGoal}
        type="goal"
        isCompleted={!!selectedGoal?.completed}
        badgeLabel={selectedGoal?.category || 'Goal'}
        onToggleDone={() => selectedGoal && toggleGoalComplete(selectedGoal.id)}
        onEdit={() => selectedGoal && openGoalModal(selectedGoal.id)}
        onDelete={() => selectedGoal && deleteGoal(selectedGoal.id)}
        onToggleMilestone={toggleGoalMilestone}
        onAddGoalTask={(gId) => openTaskModal(null, null, gId)}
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
  emptyCard: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: 4,
    gap: 6,
  },
});
