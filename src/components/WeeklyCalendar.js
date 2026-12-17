import React, { useMemo, useRef, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { startOfWeek, addDays, format, isSameDay } from 'date-fns';
import { Caption, Title, PressableScale, animateLayout, triggerHaptic } from '../design-system';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEM_WIDTH = Math.floor((SCREEN_WIDTH - 24) / 7);

export default function WeeklyCalendar({ selectedDate, onSelectDate, theme }) {
  const scrollRef = useRef(null);
  const today = useMemo(() => new Date(), []);

  // 3 weeks (previous, current, next) centered on current week so it scrolls smoothly
  const days = useMemo(() => {
    const currentWeekStart = startOfWeek(today, { weekStartsOn: 0 });
    const start = addDays(currentWeekStart, -7);
    return Array.from({ length: 21 }).map((_, i) => addDays(start, i));
  }, [today]);

  useEffect(() => {
    // Scroll to the middle week (current week) on mount
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({ x: ITEM_WIDTH * 7, animated: false });
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        decelerationRate="fast"
      >
        {days.map((day) => {
          const isSelected = isSameDay(day, selectedDate);
          const isToday = isSameDay(day, today);

          return (
            <PressableScale
              key={day.toISOString()}
              style={[
                styles.dayContainer,
                { width: ITEM_WIDTH },
                isSelected && {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  borderWidth: StyleSheet.hairlineWidth,
                },
              ]}
              onPress={() => {
                triggerHaptic('light');
                animateLayout();
                onSelectDate(day);
              }}
              scaleTo={0.94}
            >
              <Caption
                style={[
                  styles.dayName,
                  {
                    color: isSelected ? theme.text : theme.textSecondary,
                    fontWeight: isSelected ? '700' : '500',
                  },
                ]}
              >
                {format(day, 'EEE')}
              </Caption>

              <Title
                style={[
                  styles.dayNumber,
                  {
                    color: isSelected
                      ? theme.text
                      : isToday
                      ? theme.primary
                      : theme.textSecondary,
                    fontWeight: isSelected || isToday ? '700' : '600',
                  },
                ]}
              >
                {format(day, 'd')}
              </Title>
            </PressableScale>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },
  scrollContent: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
  },
  dayName: {
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0.1,
  },
  dayNumber: {
    fontSize: 15,
    lineHeight: 19,
    fontVariant: ['tabular-nums'],
  },
});
