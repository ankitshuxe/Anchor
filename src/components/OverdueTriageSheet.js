import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { addDays, format, parseISO } from 'date-fns';
import { ArrowRight, CalendarBlank, Trash } from 'phosphor-react-native';
import {
  BottomSheet,
  Title,
  Body,
  Caption,
  Button,
  triggerHaptic,
} from '../design-system';

export default function OverdueTriageSheet({
  visible,
  onClose,
  overdueTasks = [],
  todayStr,
  onMoveToDate,
  onDropTask,
  onMoveAllToToday,
  onDropAll,
  theme,
}) {
  const tomorrowStr = format(addDays(parseISO(todayStr), 1), 'yyyy-MM-dd');
  const yesterdayStr = format(addDays(parseISO(todayStr), -1), 'yyyy-MM-dd');

  const formatOrigin = (d) => {
    if (!d) return 'Earlier';
    if (d === yesterdayStr) return 'Yesterday';
    try {
      return format(parseISO(d), 'MMM d');
    } catch {
      return d;
    }
  };

  return (
    <BottomSheet visible={visible && overdueTasks.length > 0} onClose={onClose} theme={theme}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Title color={theme.text} style={styles.title}>
            Unfinished from earlier
          </Title>
          <Body color={theme.textSecondary} style={styles.subtitle}>
            Move tasks to today, reschedule, or drop what no longer matters.
          </Body>
        </View>
        <View style={[styles.countPill, { backgroundColor: theme.surfaceMuted }]}>
          <Caption color={theme.text} style={styles.countText}>
            {overdueTasks.length}
          </Caption>
        </View>
      </View>

      <ScrollView
        style={styles.list}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        {overdueTasks.map((task) => (
          <View
            key={task.id}
            style={[
              styles.row,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Title color={theme.text} style={styles.taskTitle} numberOfLines={1}>
                {task.title}
              </Title>
              <Caption color={theme.textSecondary} style={styles.taskDate}>
                From {formatOrigin(task.date)}
              </Caption>
            </View>

            <View style={styles.rowActions}>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic('light');
                  onMoveToDate(task.id, todayStr);
                }}
                style={[styles.pillBtn, { backgroundColor: theme.primary }]}
                activeOpacity={0.75}
                accessibilityLabel={`Move ${task.title} to today`}
              >
                <ArrowRight size={13} color={theme.primaryText} weight="bold" />
                <Caption color={theme.primaryText} style={styles.pillBtnText}>
                  Today
                </Caption>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  triggerHaptic('light');
                  onMoveToDate(task.id, tomorrowStr);
                }}
                style={[styles.circleBtn, { backgroundColor: theme.surfaceMuted }]}
                activeOpacity={0.75}
                accessibilityLabel={`Reschedule ${task.title} to tomorrow`}
              >
                <CalendarBlank size={15} color={theme.text} weight="regular" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  triggerHaptic('light');
                  onDropTask(task.id);
                }}
                style={[styles.circleBtn, { backgroundColor: theme.surfaceMuted }]}
                activeOpacity={0.75}
                accessibilityLabel={`Drop ${task.title}`}
              >
                <Trash size={15} color={theme.danger} weight="regular" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Drop All"
          onPress={() => {
            onDropAll();
            onClose();
          }}
          variant="surface"
          theme={theme}
          style={{ flex: 1 }}
        />
        <Button
          title="Move All to Today"
          onPress={() => {
            onMoveAllToToday();
            onClose();
          }}
          variant="primary"
          theme={theme}
          style={{ flex: 1 }}
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 14,
  },
  title: {
    fontSize: 19,
    lineHeight: 24,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
  },
  list: {
    maxHeight: 260,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  taskDate: {
    fontSize: 11.5,
    marginTop: 2,
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 34,
    paddingHorizontal: 11,
    borderRadius: 999,
  },
  pillBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  circleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
});
