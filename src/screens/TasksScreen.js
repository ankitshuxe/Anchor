import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { sortTasks } from '../lib/taskSort';
import { MagnifyingGlass, Plus, X } from 'phosphor-react-native';
import { useAnchorStore } from '../store/useAnchorStore';
import TodayHeaderCard from '../components/TodayHeaderCard';
import { FilterPills, EmptyState, Body, Caption, HELVETICA_FONT, StaggeredItem, PressableScale, triggerHaptic } from '../design-system';
import TaskCard from '../components/TaskCard';
import ItemDetailOverlay from '../components/ItemDetailOverlay';

export default function TasksScreen({ theme }) {
  const insets = useSafeAreaInsets();
  const tasks = useAnchorStore((state) => state.tasks);
  const goals = useAnchorStore((state) => state.goals);
  const toggleTask = useAnchorStore((state) => state.toggleTask);
  const deleteTask = useAnchorStore((state) => state.deleteTask);
  const openTaskModal = useAnchorStore((state) => state.openTaskModal);

  const [filter, setFilter] = useState('today'); // 'today' | 'upcoming' | 'done'
  const [query, setQuery] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (q && !t.title.toLowerCase().includes(q)) return false;
      if (filter === 'today') return t.date === todayStr;
      if (filter === 'upcoming') return !t.completed && t.date > todayStr;
      if (filter === 'done') return !!t.completed;
      return true;
    });
    return sortTasks(list);
  }, [tasks, filter, query, todayStr]);

  const completedInView = filteredTasks.filter((t) => t.completed).length;

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  );

  const selectedTaskGoal = useMemo(
    () => (selectedTask?.goalId ? goals.find((g) => g.id === selectedTask.goalId) : null),
    [selectedTask, goals]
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
          title="/tasks"
          subtitle={`${completedInView} of ${filteredTasks.length} completed`}
          completedCount={completedInView}
          totalCount={filteredTasks.length}
          onPress={() =>
            setFilter((prev) =>
              prev === 'today'
                ? 'upcoming'
                : prev === 'upcoming'
                ? 'done'
                : 'today'
            )
          }
          theme={theme}
        />

        {/* Minimal Search Bar */}
        <View
          style={[
            styles.searchBox,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <MagnifyingGlass size={16} color={theme.textSecondary} weight="regular" />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search tasks..."
            placeholderTextColor={theme.textSecondary}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <X size={15} color={theme.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Pills */}
        <FilterPills
          options={[
            { key: 'today', label: 'Today' },
            { key: 'upcoming', label: 'Upcoming' },
            { key: 'done', label: 'Done' },
          ]}
          selected={filter}
          onSelect={setFilter}
          theme={theme}
        />

        {/* Task List */}
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task, idx) => {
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
                  onPressBody={setSelectedTaskId}
                  onLongPress={setSelectedTaskId}
                />
              </StaggeredItem>
            );
          })
        ) : (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <EmptyState
              type={query.trim() ? 'search' : 'tasks'}
              title={query.trim() ? 'No matching tasks' : 'Clear mind, clear day'}
              subtitle={
                query.trim()
                  ? 'Try a different keyword or switch filters.'
                  : 'Add a task to organize what matters today.'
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
            openTaskModal(null, todayStr);
          }}
        >
          <Plus size={15} color={theme.primary} weight="bold" />
          <Body color={theme.primary} style={{ fontWeight: '600', fontSize: 14 }}>
            Add new task
          </Body>
        </PressableScale>
      </ScrollView>

      <ItemDetailOverlay
        visible={!!selectedTask}
        onClose={() => setSelectedTaskId(null)}
        item={selectedTask}
        type="task"
        isCompleted={!!selectedTask?.completed}
        badgeLabel="Inbox"
        linkedGoal={selectedTaskGoal}
        onToggleDone={() => selectedTask && toggleTask(selectedTask.id)}
        onEdit={() => selectedTask && openTaskModal(selectedTask.id, selectedTask.date)}
        onDelete={() => selectedTask && deleteTask(selectedTask.id)}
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontFamily: HELVETICA_FONT,
    fontSize: 15,
    paddingVertical: 0,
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
