import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Check, Clock, Repeat } from 'phosphor-react-native';
import { Title, Caption, AnimatedCheckbox, PressableScale, triggerHaptic } from '../design-system';

const formatTimeLabel = (timeStr) => {
  if (!timeStr) return null;
  const [hStr, mStr] = timeStr.split(':');
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
};

function TaskCard({ task, goalTitle, theme, onToggle, onPressBody, onLongPress }) {
  const isCompleted = !!task.completed;
  const timeLabel = formatTimeLabel(task.time);

  const importanceMeta =
    task.importance === 'high'
      ? { label: 'High', color: theme.danger, bg: theme.dangerSoft }
      : task.importance === 'medium'
      ? { label: 'Med', color: theme.warning, bg: theme.warningSoft }
      : task.importance === 'low'
      ? { label: 'Low', color: theme.info || theme.accent, bg: theme.infoSoft || theme.accentSoft }
      : null;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <AnimatedCheckbox
        checked={isCompleted}
        onPress={() => onToggle(task.id)}
        size={22}
        borderRadius={11}
        borderColor={isCompleted ? theme.primary : theme.border}
        backgroundColor={isCompleted ? theme.primary : 'transparent'}
        style={styles.checkboxAlign}
        accessibilityLabel={`Toggle task ${task.title}`}
      >
        {isCompleted && <Check size={12} color={theme.primaryText} weight="bold" />}
      </AnimatedCheckbox>

      <PressableScale
        style={styles.content}
        scaleTo={0.985}
        onPress={() => {
          triggerHaptic('light');
          onPressBody ? onPressBody(task.id) : onToggle(task.id);
        }}
        onLongPress={() => onLongPress && onLongPress(task.id)}
      >
        <Title
          style={[
            styles.title,
            {
              color: theme.text,
              opacity: isCompleted ? 0.45 : 1,
              textDecorationLine: isCompleted ? 'line-through' : 'none',
            },
          ]}
        >
          {goalTitle ? (
            <Text style={styles.goalPrefix}>@{goalTitle}: </Text>
          ) : null}
          {task.title}
        </Title>

        <View style={styles.rightPills}>
          {importanceMeta ? (
            <View
              style={[
                styles.timePill,
                { backgroundColor: importanceMeta.bg },
              ]}
            >
              <View style={[styles.impDot, { backgroundColor: importanceMeta.color }]} />
              <Caption color={importanceMeta.color} style={styles.timeText}>
                {importanceMeta.label}
              </Caption>
            </View>
          ) : null}

          {task.repeat ? (
            <View
              style={[
                styles.timePill,
                { backgroundColor: theme.surfaceMuted },
              ]}
            >
              <Repeat size={11} color={theme.textSecondary} weight="regular" />
              <Caption color={theme.textSecondary} style={styles.timeText}>
                {task.repeat === 'daily'
                  ? 'Daily'
                  : task.repeat === 'weekdays'
                  ? 'Weekdays'
                  : 'Weekly'}
              </Caption>
            </View>
          ) : null}

          {timeLabel ? (
            <View
              style={[
                styles.timePill,
                { backgroundColor: theme.background },
              ]}
            >
              <Clock
                size={11}
                color={isCompleted ? theme.textSecondary : theme.danger}
                weight="regular"
              />
              <Caption
                style={[
                  styles.timeText,
                  { color: theme.textSecondary },
                ]}
              >
                {timeLabel}
              </Caption>
            </View>
          ) : null}
        </View>
      </PressableScale>
    </View>
  );
}

export default React.memo(TaskCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
    gap: 13,
  },
  checkboxAlign: {
    marginTop: 1,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400',
  },
  goalPrefix: {
    fontWeight: '700',
  },
  rightPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 4,
  },
  timeText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
  impDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
