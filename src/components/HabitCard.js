import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Check, Flame, Repeat } from 'phosphor-react-native';
import { Title, Caption, AnimatedCheckbox, PressableScale, triggerHaptic } from '../design-system';
import { IconMap } from './IconMap';

function HabitCard({
  habit,
  theme,
  dateStr,
  onToggle,
  onPressBody,
  onLongPress,
}) {
  const current = habit.completions[dateStr] || 0;
  const isCompleted = current > 0;
  const streak = habit.currentStreak || 0;
  const isBreak = habit.goalType === 'break';
  const HabitIcon = (habit.icon && IconMap[habit.icon]) || Repeat;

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
        onPress={() => onToggle(habit.id)}
        size={22}
        borderRadius={11}
        borderColor={isCompleted ? theme.primary : theme.border}
        backgroundColor={isCompleted ? theme.primary : 'transparent'}
        style={styles.checkboxAlign}
        accessibilityLabel={`Toggle habit ${habit.name}`}
      >
        {isCompleted && <Check size={12} color={theme.primaryText} weight="bold" />}
      </AnimatedCheckbox>

      <PressableScale
        style={styles.content}
        scaleTo={0.985}
        onPress={() => {
          triggerHaptic('light');
          onPressBody ? onPressBody(habit.id) : onToggle(habit.id);
        }}
        onLongPress={() => onLongPress && onLongPress(habit.id)}
      >
        <View
          style={[
            styles.iconBadge,
            {
              backgroundColor: isBreak ? theme.dangerSoft : theme.surfaceMuted,
              opacity: isCompleted ? 0.45 : 1,
            },
          ]}
        >
          <HabitIcon
            size={15}
            color={isBreak ? theme.danger : theme.primary}
            weight="regular"
          />
        </View>

        <Title
          style={[
            styles.name,
            {
              color: theme.text,
              opacity: isCompleted ? 0.45 : 1,
              textDecorationLine: isCompleted ? 'line-through' : 'none',
            },
          ]}
        >
          {habit.name}
        </Title>

        <View style={styles.rightMeta}>
          {isBreak && (
            <View style={[styles.typePill, { backgroundColor: theme.dangerSoft }]}>
              <Caption color={theme.danger} style={styles.typeText}>
                avoid
              </Caption>
            </View>
          )}
          <View style={[styles.streakPill, { backgroundColor: theme.background }]}>
            <Flame
              size={12}
              color={streak > 0 ? theme.warning : theme.textSecondary}
              weight={streak > 0 ? 'fill' : 'regular'}
            />
            <Caption
              color={streak > 0 ? theme.text : theme.textSecondary}
              style={styles.streakText}
            >
              {streak}d
            </Caption>
          </View>
        </View>
      </PressableScale>
    </View>
  );
}

export default React.memo(HabitCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
    gap: 12,
  },
  checkboxAlign: {
    marginTop: 0,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  name: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400',
  },
  rightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  typePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  typeText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 4,
  },
  streakText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
});
