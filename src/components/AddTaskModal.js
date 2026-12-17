import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { addDays, format } from 'date-fns';
import { useAnchorStore } from '../store/useAnchorStore';
import { BottomSheet, Button, Title, Caption, HELVETICA_FONT } from '../design-system';

export default function AddTaskModal({ visible, onClose, theme, taskId, defaultDate, defaultGoalId }) {
  const tasks = useAnchorStore((state) => state.tasks);
  const goals = useAnchorStore((state) => state.goals);
  const addTask = useAnchorStore((state) => state.addTask);
  const updateTask = useAnchorStore((state) => state.updateTask);

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [hasTime, setHasTime] = useState(false);
  const [timeDate, setTimeDate] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [repeat, setRepeat] = useState(null);
  const [importance, setImportance] = useState(null);
  const [goalId, setGoalId] = useState(null);

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const tomorrowStr = format(addDays(new Date(), 1), 'yyyy-MM-dd');
  const in3DaysStr = format(addDays(new Date(), 3), 'yyyy-MM-dd');
  const nextWeekStr = format(addDays(new Date(), 7), 'yyyy-MM-dd');

  useEffect(() => {
    if (!visible) return;
    if (taskId) {
      const existing = tasks.find((t) => t.id === taskId);
      if (existing) {
        setTitle(existing.title);
        setNotes(existing.notes || '');
        setDate(existing.date || todayStr);
        setRepeat(existing.repeat || null);
        setImportance(existing.importance || null);
        setGoalId(existing.goalId || null);
        if (existing.time) {
          const [h, m] = existing.time.split(':').map(Number);
          const d = new Date();
          d.setHours(h || 9, m || 0, 0, 0);
          setTimeDate(d);
          setHasTime(true);
        } else {
          setHasTime(false);
        }
        return;
      }
    }
    setTitle('');
    setNotes('');
    setDate(defaultDate || todayStr);
    setHasTime(false);
    const defaultTime = new Date();
    defaultTime.setHours(9, 0, 0, 0);
    setTimeDate(defaultTime);
    setRepeat(null);
    setImportance(null);
    setGoalId(defaultGoalId || null);
    setShowTimePicker(false);
  }, [visible, taskId, defaultDate, defaultGoalId]);

  const handleSave = () => {
    if (!title.trim()) return;
    const formattedTime = hasTime ? format(timeDate, 'HH:mm') : null;
    const payload = {
      title: title.trim(),
      notes: notes.trim(),
      date,
      time: formattedTime,
      repeat,
      importance,
      goalId,
    };
    if (taskId) {
      updateTask(taskId, payload);
    } else {
      addTask(payload);
    }
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} theme={theme}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Title color={theme.text} style={styles.sheetTitle}>
          {taskId ? 'Edit task' : 'New task'}
        </Title>

        <Caption color={theme.textSecondary} style={styles.label}>
          TASK
        </Caption>
        <TextInput
          style={[
            styles.input,
            {
              color: theme.text,
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
          placeholder="e.g., Morning run · 5 km"
          placeholderTextColor={theme.textSecondary}
          value={title}
          onChangeText={setTitle}
          autoFocus={!taskId}
          returnKeyType="done"
        />

        <Caption color={theme.textSecondary} style={styles.label}>
          NOTES (OPTIONAL)
        </Caption>
        <TextInput
          style={[
            styles.notesInput,
            {
              color: theme.text,
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
          placeholder="Add details or context..."
          placeholderTextColor={theme.textSecondary}
          value={notes}
          onChangeText={setNotes}
          multiline
        />

        {goals.filter((g) => !g.completed).length > 0 && (
          <>
            <Caption color={theme.textSecondary} style={styles.label}>
              LINK TO GOAL (OPTIONAL)
            </Caption>
            <View style={styles.chipRow}>
              <TouchableOpacity
                onPress={() => setGoalId(null)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: !goalId ? theme.primary : theme.surfaceMuted,
                  },
                ]}
                activeOpacity={0.75}
              >
                <Caption color={!goalId ? theme.primaryText : theme.textSecondary} style={styles.chipText}>
                  None
                </Caption>
              </TouchableOpacity>
              {goals
                .filter((g) => !g.completed)
                .map((g) => {
                  const active = goalId === g.id;
                  return (
                    <TouchableOpacity
                      key={g.id}
                      onPress={() => setGoalId(active ? null : g.id)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active ? theme.primary : theme.surfaceMuted,
                        },
                      ]}
                      activeOpacity={0.75}
                    >
                      <Caption color={active ? theme.primaryText : theme.text} style={styles.chipText} numberOfLines={1}>
                        {g.title}
                      </Caption>
                    </TouchableOpacity>
                  );
                })}
            </View>
          </>
        )}

        <Caption color={theme.textSecondary} style={styles.label}>
          WHEN
        </Caption>
        <View style={styles.chipRow}>
          {[
            { label: 'Today', value: todayStr },
            { label: 'Tomorrow', value: tomorrowStr },
            { label: 'In 3 days', value: in3DaysStr },
            { label: 'Next week', value: nextWeekStr },
            ...(defaultDate &&
            defaultDate !== todayStr &&
            defaultDate !== tomorrowStr &&
            defaultDate !== in3DaysStr &&
            defaultDate !== nextWeekStr
              ? [{ label: format(new Date(defaultDate + 'T00:00:00'), 'MMM d'), value: defaultDate }]
              : []),
          ].map((opt) => {
            const active = date === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setDate(opt.value)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primary : theme.surfaceMuted,
                  },
                ]}
                activeOpacity={0.75}
              >
                <Caption color={active ? theme.primaryText : theme.textSecondary} style={styles.chipText}>
                  {opt.label}
                </Caption>
              </TouchableOpacity>
            );
          })}
        </View>

        <Caption color={theme.textSecondary} style={styles.label}>
          TIME (OPTIONAL)
        </Caption>
        <View style={styles.chipRow}>
          <TouchableOpacity
            onPress={() => {
              if (!hasTime) {
                setHasTime(true);
                if (Platform.OS !== 'web') setShowTimePicker(true);
              } else {
                setHasTime(false);
                setShowTimePicker(false);
              }
            }}
            style={[
              styles.chip,
              {
                backgroundColor: hasTime ? theme.primary : theme.surfaceMuted,
              },
            ]}
            activeOpacity={0.75}
          >
            <Caption color={hasTime ? theme.primaryText : theme.textSecondary} style={styles.chipText}>
              {hasTime ? format(timeDate, 'h:mm a') : 'Add time'}
            </Caption>
          </TouchableOpacity>

          {hasTime && Platform.OS !== 'web' && (
            <TouchableOpacity
              onPress={() => setShowTimePicker(true)}
              style={[styles.chip, { backgroundColor: theme.surfaceMuted }]}
              activeOpacity={0.75}
            >
              <Caption color={theme.text} style={styles.chipText}>
                Change
              </Caption>
            </TouchableOpacity>
          )}
        </View>

        {hasTime && Platform.OS === 'web' && (
          <View style={[styles.chipRow, { marginTop: 8 }]}>
            {[
              { label: '9:00 AM', h: 9, m: 0 },
              { label: '12:00 PM', h: 12, m: 0 },
              { label: '3:00 PM', h: 15, m: 0 },
              { label: '6:00 PM', h: 18, m: 0 },
              { label: '8:30 PM', h: 20, m: 30 },
            ].map((preset) => {
              const isSelected =
                timeDate.getHours() === preset.h && timeDate.getMinutes() === preset.m;
              return (
                <TouchableOpacity
                  key={preset.label}
                  onPress={() => {
                    const d = new Date(timeDate);
                    d.setHours(preset.h, preset.m, 0, 0);
                    setTimeDate(d);
                  }}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected ? theme.primary : theme.surfaceMuted,
                    },
                  ]}
                  activeOpacity={0.75}
                >
                  <Caption color={isSelected ? theme.primaryText : theme.textSecondary} style={styles.chipText}>
                    {preset.label}
                  </Caption>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {showTimePicker && Platform.OS !== 'web' && (
          <DateTimePicker
            value={timeDate}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selected) => {
              if (Platform.OS === 'android') setShowTimePicker(false);
              if (selected) setTimeDate(selected);
            }}
          />
        )}

        <Caption color={theme.textSecondary} style={styles.label}>
          REPEAT (OPTIONAL)
        </Caption>
        <View style={styles.chipRow}>
          {[
            { key: null, label: 'Never' },
            { key: 'daily', label: 'Daily' },
            { key: 'weekdays', label: 'Weekdays' },
            { key: 'weekly', label: 'Weekly' },
          ].map((opt) => {
            const isSelected = repeat === opt.key;
            return (
              <TouchableOpacity
                key={opt.label}
                onPress={() => setRepeat(opt.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isSelected ? theme.primary : theme.surfaceMuted,
                  },
                ]}
                activeOpacity={0.75}
              >
                <Caption
                  color={isSelected ? theme.primaryText : theme.textSecondary}
                  style={styles.chipText}
                >
                  {opt.label}
                </Caption>
              </TouchableOpacity>
            );
          })}
        </View>

        <Caption color={theme.textSecondary} style={styles.label}>
          IMPORTANCE (OPTIONAL)
        </Caption>
        <View style={styles.chipRow}>
          {[
            { key: 'low', label: 'Low', color: theme.info || theme.accent, softBg: theme.infoSoft || theme.accentSoft },
            { key: 'medium', label: 'Medium', color: theme.warning, softBg: theme.warningSoft },
            { key: 'high', label: 'High', color: theme.danger, softBg: theme.dangerSoft },
          ].map((lvl) => {
            const isSelected = importance === lvl.key;
            return (
              <TouchableOpacity
                key={lvl.key}
                onPress={() => setImportance(isSelected ? null : lvl.key)}
                style={[
                  styles.chip,
                  styles.importanceChip,
                  {
                    backgroundColor: isSelected ? lvl.softBg : theme.surfaceMuted,
                    borderColor: isSelected ? lvl.color : 'transparent',
                    borderWidth: 1,
                  },
                ]}
                activeOpacity={0.75}
              >
                <View style={[styles.importanceDot, { backgroundColor: lvl.color }]} />
                <Caption
                  color={isSelected ? lvl.color : theme.textSecondary}
                  style={styles.chipText}
                >
                  {lvl.label}
                </Caption>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.actions}>
          <Button
            title="Cancel"
            onPress={onClose}
            theme={theme}
            variant="surface"
            style={{ flex: 1 }}
          />
          <Button
            title={taskId ? 'Save' : 'Add task'}
            onPress={handleSave}
            disabled={!title.trim()}
            theme={theme}
            style={{ flex: 1 }}
          />
        </View>
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetTitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    letterSpacing: -0.4,
    marginBottom: 14,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    fontFamily: HELVETICA_FONT,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    marginBottom: 4,
  },
  notesInput: {
    fontFamily: HELVETICA_FONT,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    minHeight: 52,
    marginBottom: 4,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    maxWidth: 180,
  },
  importanceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  importanceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 22,
    marginBottom: 12,
  },
});
