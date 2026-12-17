import React, { useEffect, useRef } from 'react';
import {
  View,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  ScrollView,
  Animated,
} from 'react-native';
import { format } from 'date-fns';
import {
  Check,
  Tray,
  Target,
  Repeat,
  PencilSimple,
  Trash,
  X,
  Plus,
  ChartBar,
} from 'phosphor-react-native';
import { Title, Body, Caption } from './Typography';
import Button from './Button';
import { AnimatedCheckbox, PressableScale, USE_NATIVE_DRIVER } from '../theme/motion';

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
  const cardSlide = useRef(new Animated.Value(28)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const barSlide = useRef(new Animated.Value(24)).current;
  const barOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible && item) {
      cardSlide.setValue(28);
      cardOpacity.setValue(0);
      barSlide.setValue(24);
      barOpacity.setValue(0);

      Animated.parallel([
        Animated.spring(cardSlide, {
          toValue: 0,
          speed: 24,
          bounciness: 6,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(barSlide, {
          toValue: 0,
          speed: 22,
          bounciness: 6,
          delay: 45,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(barOpacity, {
          toValue: 1,
          duration: 200,
          delay: 45,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    }
  }, [visible, item?.id]);

  if (!visible || !item) return null;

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
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={styles.sheetContainer}>
              {/* Main Detail Card */}
              <Animated.View
                style={[
                  styles.detailCard,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    opacity: cardOpacity,
                    transform: [{ translateY: cardSlide }],
                  },
                ]}
              >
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
                    {isCompleted && <Check size={13} color="#FFFFFF" weight="bold" />}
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

                  <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
                    <X size={18} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>

                <Body color={theme.textSecondary} style={styles.description}>
                  {descText}
                </Body>

                {/* Goal Milestones inside Detail Card */}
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
                          {ms.completed && <Check size={10} color="#FFFFFF" weight="bold" />}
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

                  <View style={[styles.badgePill, { backgroundColor: theme.surfaceMuted }]}>
                    <BadgeIcon size={13} color={theme.primary} weight="duotone" />
                    <Caption color={theme.primary} style={styles.badgeText}>
                      {linkedGoal ? linkedGoal.title : badgeLabel || 'Inbox'}
                    </Caption>
                  </View>
                </View>
              </Animated.View>

              {/* Two-part Floating Action Bar (matching reference) */}
              <Animated.View
                style={[
                  styles.actionBarRow,
                  {
                    opacity: barOpacity,
                    transform: [{ translateY: barSlide }],
                  },
                ]}
              >
                <Button
                  title={isCompleted ? 'Undo' : 'Done'}
                  onPress={() => {
                    onToggleDone();
                    onClose();
                  }}
                  variant={isCompleted ? 'elevated' : 'primary'}
                  pill
                  size="md"
                  theme={theme}
                  icon={
                    <View
                      style={[
                        styles.doneCheckBox,
                        {
                          backgroundColor: isCompleted ? theme.primary : '#FFFFFF',
                        },
                      ]}
                    >
                      <Check
                        size={12}
                        color={isCompleted ? '#FFFFFF' : theme.primary}
                        weight="bold"
                      />
                    </View>
                  }
                  style={{ flex: 1 }}
                />

                <View
                  style={[
                    styles.quickActionsPill,
                    {
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  {type === 'goal' && onAddGoalTask && (
                    <TouchableOpacity
                      onPress={() => {
                        onClose();
                        onAddGoalTask(item.id);
                      }}
                      style={styles.quickActionBtn}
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
                      style={styles.quickActionBtn}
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
                    style={styles.quickActionBtn}
                    activeOpacity={0.7}
                    accessibilityLabel="Edit"
                  >
                    <PencilSimple size={18} color={theme.textSecondary} weight="regular" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => {
                      onClose();
                      onDelete();
                    }}
                    style={styles.quickActionBtn}
                    activeOpacity={0.7}
                    accessibilityLabel="Delete"
                  >
                    <Trash size={18} color={theme.danger} weight="regular" />
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 34,
  },
  sheetContainer: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  detailCard: {
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 20,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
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
  actionBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  doneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 14,
    gap: 8,
  },
  doneCheckBox: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: {
    fontSize: 14,
    fontWeight: '700',
  },
  quickActionsPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  quickActionBtn: {
    padding: 6,
    borderRadius: 8,
  },
});
