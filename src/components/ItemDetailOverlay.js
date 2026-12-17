import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { format } from 'date-fns';
import {
  Check,
  Tray,
  Target,
  Repeat,
  PencilSimple,
  Trash,
  Plus,
  ChartBar,
  ArrowCounterClockwise,
} from 'phosphor-react-native';
import {
  BottomSheet,
  Title,
  Body,
  Caption,
  Button,
  AnimatedCheckbox,
} from '../design-system';
import { useAnchorStore } from '../store/useAnchorStore';

export default function ItemDetailOverlay({
  visible,
  onClose,
  item,
  type, // 'task' | 'habit' | 'goal'
  isCompleted,
  badgeLabel,
  linkedGoal,
  onToggleDone,
  onEdit,
  onDelete,
  onToggleMilestone,
  onAddGoalTask,
  onViewHabitStats,
  theme,
}) {
  const showPopup = useAnchorStore((state) => state.showPopup);

  if (!item) {
    return <BottomSheet visible={false} onClose={onClose} theme={theme} />;
  }

  const titleText = type === 'habit' ? item.name : item.title;
  const descText =
    type === 'habit'
      ? item.notes ||
        `${item.goalType === 'break' ? 'Break habit' : 'Build habit'} · ${
          item.currentStreak || 0
        } day streak · ${item.totalCompletions || 0} total completions.`
      : type === 'goal'
      ? item.description || 'Track milestones and linked habits to reach this goal.'
      : item.notes || 'No extra notes added for this task.';

  let createdLabel = '';
  if (item.createdAt) {
    try {
      createdLabel = `${format(new Date(item.createdAt), 'd MMM, h:mma')} created`;
    } catch (e) {
      createdLabel = '';
    }
  }

  const BadgeIcon = type === 'goal' ? Target : type === 'habit' ? Repeat : Tray;

  return (
    <BottomSheet visible={visible && !!item} onClose={onClose} theme={theme}>
      <View style={styles.sheetContent}>
        <View style={styles.headerRow}>
          <AnimatedCheckbox
            checked={!!isCompleted}
            onPress={onToggleDone}
            borderColor={isCompleted ? theme.primary : theme.border}
            backgroundColor={isCompleted ? theme.primary : 'transparent'}
            size={22}
            borderRadius={11}
            accessibilityLabel={`Toggle ${titleText}`}
          >
            {isCompleted && <Check size={13} color={theme.primaryText} weight="bold" />}
          </AnimatedCheckbox>

          <Title
            color={theme.text}
            style={[
              styles.title,
              isCompleted && { textDecorationLine: 'line-through', opacity: 0.5 },
            ]}
          >
            {titleText}
          </Title>
        </View>

        <Body color={theme.textSecondary} style={styles.description}>
          {descText}
        </Body>

        {type === 'goal' && item.milestones && item.milestones.length > 0 && (
          <ScrollView style={styles.milestoneList} nestedScrollEnabled>
            {item.milestones.map((ms) => (
              <TouchableOpacity
                key={ms.id}
                style={[styles.milestoneRow, { borderColor: theme.border }]}
                onPress={() => onToggleMilestone && onToggleMilestone(item.id, ms.id)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.msCheckbox,
                    {
                      borderColor: ms.completed ? theme.primary : theme.textSecondary,
                      backgroundColor: ms.completed ? theme.primary : 'transparent',
                    },
                  ]}
                >
                  {ms.completed && <Check size={10} color={theme.primaryText} weight="bold" />}
                </View>
                <Body
                  color={theme.text}
                  style={[
                    styles.msText,
                    ms.completed && { textDecorationLine: 'line-through', opacity: 0.5 },
                  ]}
                >
                  {ms.title}
                </Body>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        <View style={styles.footerMeta}>
          <Caption color={theme.textSecondary} style={styles.createdText}>
            {createdLabel}
          </Caption>

          <View style={[styles.badgePill, { backgroundColor: theme.surface }]}>
            <BadgeIcon size={13} color={theme.primary} weight="regular" />
            <Caption color={theme.primary} style={styles.badgeText}>
              {linkedGoal ? linkedGoal.title : badgeLabel || 'Inbox'}
            </Caption>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.actionBarRow}>
          <Button
            title={isCompleted ? 'Undo' : 'Mark as Done'}
            onPress={() => {
              onToggleDone();
              onClose();
            }}
            variant={isCompleted ? 'surface' : 'primary'}
            pill
            size="md"
            theme={theme}
            icon={
              isCompleted ? (
                <ArrowCounterClockwise size={16} color={theme.text} weight="bold" />
              ) : (
                <View
                  style={[
                    styles.openRing,
                    { borderColor: theme.primaryText },
                  ]}
                />
              )
            }
            style={{ flex: 1 }}
          />

          <View style={styles.quickActionsRow}>
            {type === 'goal' && onAddGoalTask && (
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onAddGoalTask(item.id);
                }}
                style={[
                  styles.circleActionBtn,
                  { backgroundColor: theme.surfaceMuted },
                ]}
                activeOpacity={0.7}
                accessibilityLabel="Add task for goal"
              >
                <Plus size={18} color={theme.primary} weight="bold" />
              </TouchableOpacity>
            )}

            {type === 'habit' && onViewHabitStats && (
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onViewHabitStats(item.id);
                }}
                style={[
                  styles.circleActionBtn,
                  { backgroundColor: theme.surfaceMuted },
                ]}
                activeOpacity={0.7}
                accessibilityLabel="View habit stats"
              >
                <ChartBar size={18} color={theme.primary} weight="regular" />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => {
                onClose();
                onEdit();
              }}
              style={[
                styles.circleActionBtn,
                { backgroundColor: theme.surfaceMuted },
              ]}
              activeOpacity={0.7}
              accessibilityLabel="Edit"
            >
              <PencilSimple size={18} color={theme.text} weight="regular" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                const label = type === 'goal' ? 'Goal' : type === 'habit' ? 'Habit' : 'Task';
                const deleteHandler = onDelete;
                onClose();
                setTimeout(() => {
                  showPopup(
                    `Delete ${label}?`,
                    `Are you sure you want to delete "${titleText}"? This action cannot be undone.`,
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Delete',
                        style: 'destructive',
                        onPress: () => deleteHandler && deleteHandler(),
                      },
                    ]
                  );
                }, 180);
              }}
              style={[
                styles.circleActionBtn,
                { backgroundColor: theme.surfaceMuted },
              ]}
              activeOpacity={0.7}
              accessibilityLabel="Delete"
            >
              <Trash size={18} color={theme.danger} weight="regular" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetContent: {
    paddingTop: 4,
    paddingBottom: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  title: {
    flex: 1,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  milestoneList: {
    maxHeight: 160,
    marginBottom: 14,
  },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    gap: 10,
  },
  msCheckbox: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  msText: {
    flex: 1,
    fontSize: 13,
  },
  footerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  createdText: {
    fontSize: 11,
    fontWeight: '500',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 5,
    maxWidth: 180,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 16,
  },
  actionBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  openRing: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.8,
  },
  quickActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  circleActionBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
