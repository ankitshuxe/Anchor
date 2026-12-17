import React, { useState, useMemo } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { Plus } from 'phosphor-react-native';
import { useAnchorStore } from '../store/useAnchorStore';
import TodayHeaderCard from '../components/TodayHeaderCard';
import { FilterPills, EmptyState, Body, Caption, StaggeredItem, PressableScale, triggerHaptic } from '../design-system';
import HabitCard from '../components/HabitCard';
import ItemDetailOverlay from '../components/ItemDetailOverlay';
import HabitDetailModal from '../components/HabitDetailModal';

export default function HabitsScreen({ theme }) {
  const insets = useSafeAreaInsets();
  const habits = useAnchorStore((state) => state.habits);
  const toggleCompletion = useAnchorStore((state) => state.toggleCompletion);
  const deleteHabit = useAnchorStore((state) => state.deleteHabit);
  const openHabitModal = useAnchorStore((state) => state.openHabitModal);

  const [filter, setFilter] = useState('all'); // 'all' | 'build' | 'break'
  const [selectedHabitId, setSelectedHabitId] = useState(null);
  const [statsHabitId, setStatsHabitId] = useState(null);

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const filteredHabits = useMemo(() => {
    if (filter === 'build') return habits.filter((h) => h.goalType !== 'break');
    if (filter === 'break') return habits.filter((h) => h.goalType === 'break');
    return habits;
  }, [habits, filter]);

  const completedToday = filteredHabits.filter(
    (h) => (h.completions[todayStr] || 0) > 0
  ).length;

  const selectedHabit = useMemo(
    () => habits.find((h) => h.id === selectedHabitId) || null,
    [habits, selectedHabitId]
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
          title="/habits"
          subtitle={`${completedToday} of ${filteredHabits.length} done today`}
          completedCount={completedToday}
          totalCount={filteredHabits.length}
          onPress={() =>
            setFilter((prev) =>
              prev === 'all' ? 'build' : prev === 'build' ? 'break' : 'all'
            )
          }
          theme={theme}
        />

        {/* Filter Pills */}
        <FilterPills
          options={[
            { key: 'all', label: `All (${habits.length})` },
            {
              key: 'build',
              label: `Build (${habits.filter((h) => h.goalType !== 'break').length})`,
            },
            {
              key: 'break',
              label: `Break (${habits.filter((h) => h.goalType === 'break').length})`,
            },
          ]}
          selected={filter}
          onSelect={setFilter}
          theme={theme}
        />

        {/* Habits List */}
        {filteredHabits.length > 0 ? (
          filteredHabits.map((habit, idx) => (
            <StaggeredItem key={habit.id} index={idx}>
              <HabitCard
                habit={habit}
                theme={theme}
                dateStr={todayStr}
                onToggle={(id) => toggleCompletion(id, todayStr)}
                onPressBody={setSelectedHabitId}
                onLongPress={setSelectedHabitId}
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
              type="habits"
              title="Plant your first routine"
              subtitle="Build positive daily rituals or track habits you want to break."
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
            openHabitModal();
          }}
        >
          <Plus size={15} color={theme.primary} weight="bold" />
          <Body color={theme.primary} style={{ fontWeight: '600', fontSize: 14 }}>
            Add new habit
          </Body>
        </PressableScale>
      </ScrollView>

      <ItemDetailOverlay
        visible={!!selectedHabit}
        onClose={() => setSelectedHabitId(null)}
        item={selectedHabit}
        type="habit"
        isCompleted={
          selectedHabit ? (selectedHabit.completions[todayStr] || 0) > 0 : false
        }
        badgeLabel={selectedHabit?.goalType === 'break' ? 'Break habit' : 'Daily habit'}
        onToggleDone={() =>
          selectedHabit && toggleCompletion(selectedHabit.id, todayStr)
        }
        onEdit={() => selectedHabit && openHabitModal(selectedHabit.id)}
        onDelete={() => selectedHabit && deleteHabit(selectedHabit.id)}
        onViewHabitStats={(id) => setStatsHabitId(id)}
        theme={theme}
      />

      <HabitDetailModal
        visible={!!statsHabitId}
        onClose={() => setStatsHabitId(null)}
        habitId={statsHabitId}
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
