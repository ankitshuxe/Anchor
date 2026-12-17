import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { format } from 'date-fns';
import { Check, CalendarBlank, Repeat, CheckCircle } from 'phosphor-react-native';
import { Title, Caption, Heading, AnimatedCheckbox, PressableScale, triggerHaptic } from '../design-system';

function GoalCard({
  goal,
  linkedTasksCount = 0,
  theme,
  onToggleComplete,
  onPressBody,
}) {
  const milestones = goal.milestones || [];
  const doneMs = milestones.filter((m) => m.completed).length;
  const totalMs = milestones.length;
  const pct = goal.completed
    ? 100
    : totalMs > 0
    ? Math.round((doneMs / totalMs) * 100)
    : 0;

  const progressAnim = useRef(new Animated.Value(pct)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: pct,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [pct]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  let dueLabel = null;
  if (goal.targetDate) {
    try {
      dueLabel = format(new Date(goal.targetDate + 'T00:00:00'), 'd MMM');
    } catch (e) {
      dueLabel = null;
    }
  }

  return (
    <PressableScale
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
      scaleTo={0.985}
      onPress={() => {
        triggerHaptic('light');
        if (onPressBody) onPressBody(goal.id);
      }}
    >
      {/* Top Meta Row: Category pill + due date / linked counts */}
      <View style={styles.topMetaRow}>
        <View style={[styles.catPill, { backgroundColor: theme.surfaceMuted }]}>
          <Caption color={theme.primary} style={styles.catText}>
            {goal.category || 'Personal'}
          </Caption>
        </View>

        <View style={styles.metaRow}>
          {(goal.linkedHabitIds?.length || 0) > 0 && (
            <View style={styles.metaBadge}>
              <Repeat size={11} color={theme.textSecondary} />
              <Caption color={theme.textSecondary} style={styles.metaText}>
                {goal.linkedHabitIds.length}
              </Caption>
            </View>
          )}
          {linkedTasksCount > 0 && (
            <View style={styles.metaBadge}>
              <CheckCircle size={11} color={theme.textSecondary} weight="regular" />
              <Caption color={theme.textSecondary} style={styles.metaText}>
                {linkedTasksCount}
              </Caption>
            </View>
          )}
          {dueLabel && (
            <View style={styles.metaBadge}>
              <CalendarBlank size={11} color={theme.textSecondary} weight="regular" />
              <Caption color={theme.textSecondary} style={styles.metaText}>
                {dueLabel}
              </Caption>
            </View>
          )}
        </View>
      </View>

      {/* Title + Progress Percentage (Image 1 Stage Progress style) */}
      <View style={styles.middleRow}>
        <View style={styles.titleBlock}>
          <AnimatedCheckbox
            checked={!!goal.completed}
            onPress={() => onToggleComplete(goal.id)}
            size={22}
            borderRadius={11}
            borderColor={goal.completed ? theme.primary : theme.border}
            backgroundColor={goal.completed ? theme.primary : 'transparent'}
            style={{ marginTop: 1 }}
            accessibilityLabel={`Toggle goal ${goal.title}`}
          >
            {goal.completed && <Check size={12} color={theme.primaryText} weight="bold" />}
          </AnimatedCheckbox>

          <View style={styles.titleTextWrap}>
            <Title
              style={[
                styles.title,
                {
                  color: theme.text,
                  opacity: goal.completed ? 0.5 : 1,
                  textDecorationLine: goal.completed ? 'line-through' : 'none',
                },
              ]}
            >
              {goal.title}
            </Title>
            {totalMs > 0 && (
              <Caption color={theme.textSecondary} style={styles.milestoneSub}>
                {doneMs} out of {totalMs} milestones completed
              </Caption>
            )}
          </View>
        </View>

        <Heading color={theme.text} style={styles.pctBig}>
          {pct}%
        </Heading>
      </View>

      {/* Sleek Progress Bar */}
      <View style={[styles.track, { backgroundColor: theme.surfaceMuted }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: goal.completed ? theme.success : theme.primary,
              width: progressWidth,
            },
          ]}
        />
      </View>
    </PressableScale>
  );
}

export default React.memo(GoalCard);

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 10,
    gap: 12,
  },
  topMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 7,
  },
  catText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
  },
  middleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  titleTextWrap: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  milestoneSub: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
  pctBig: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  },
  track: {
    height: 5,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
