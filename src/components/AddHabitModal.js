import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, ScrollView, Platform, Text } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAnchorStore } from '../store/useAnchorStore';
import {
  BottomSheet,
  Button,
  SegmentedControl,
  Toggle,
  Title,
  Body,
  Caption,
  HELVETICA_FONT,
} from '../design-system';
import IconSelector from './IconSelector';
import { format } from 'date-fns';
import Notifications from '../lib/notifications';

export default function AddHabitModal({ visible, onClose, theme, habitId }) {
  const addHabit = useAnchorStore((state) => state.addHabit);
  const updateHabit = useAnchorStore((state) => state.updateHabit);
  const habits = useAnchorStore((state) => state.habits);
  const showPopup = useAnchorStore((state) => state.showPopup);
  
  const [goalType, setGoalType] = useState('Build habit');
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [icon, setIcon] = useState('Activity');
  const [everyDay, setEveryDay] = useState(true);
  const [selectedDays, setSelectedDays] = useState([0, 1, 2, 3, 4, 5, 6]); // 0 = Sunday, 1 = Monday
  const [startDate, setStartDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Initialize or reset form when modal visibility or habitId changes
  useEffect(() => {
    if (visible) {
      if (habitId) {
        const habitToEdit = habits.find(h => h.id === habitId);
        if (habitToEdit) {
          setName(habitToEdit.name);
          setNotes(habitToEdit.notes || '');
          setGoalType(habitToEdit.goalType === 'break' ? 'Break habit' : 'Build habit');
          setIcon(habitToEdit.icon);
          setStartDate(new Date(habitToEdit.startDate || Date.now()));
          
          if (habitToEdit.frequency && habitToEdit.frequency.type === 'weekly') {
            setEveryDay(false);
            setSelectedDays(habitToEdit.frequency.days || []);
          } else {
            setEveryDay(true);
          }
          
          if (habitToEdit.reminderTime) {
            setReminderEnabled(true);
            setReminderTime(new Date(habitToEdit.reminderTime));
          } else {
            setReminderEnabled(false);
          }
        }
      } else {
        setName('');
        setNotes('');
        setGoalType('Build habit');
        setIcon('Activity');
        setStartDate(new Date());
        setEveryDay(true);
        setSelectedDays([0, 1, 2, 3, 4, 5, 6]);
        setReminderEnabled(false);
        setReminderTime(new Date());
      }
    }
  }, [visible, habitId]);

  useEffect(() => {
    // Only auto-switch icon if we are NOT editing, to avoid overwriting their saved icon
    if (!habitId) {
      setIcon(goalType === 'Break habit' ? 'Wine' : 'Activity');
    }
  }, [goalType]);

  const handleToggleDay = (dayIndex) => {
    if (selectedDays.includes(dayIndex)) {
      if (selectedDays.length > 1) {
        setSelectedDays(selectedDays.filter(d => d !== dayIndex));
      }
    } else {
      setSelectedDays([...selectedDays, dayIndex].sort());
    }
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    
    // Request notification permissions if reminder is enabled
    if (reminderEnabled && Notifications) {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        showPopup('Notifications Disabled', 'Please enable notifications in your device settings to receive habit reminders.');
        setReminderEnabled(false);
        return;
      }
    }

    const payload = {
      name: name.trim(),
      notes: notes.trim(),
      goalType: goalType === 'Build habit' ? 'build' : 'break',
      icon,
      tags: [],
      startDate: startDate.toISOString(),
      frequency: everyDay ? { type: 'daily' } : { type: 'weekly', days: selectedDays },
      reminderTime: reminderEnabled ? reminderTime.toISOString() : null,
    };

    if (habitId) {
      updateHabit(habitId, payload);
    } else {
      addHabit(payload);
    }
    
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} theme={theme}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always">
        <SegmentedControl 
          options={['Build habit', 'Break habit']} 
          selected={goalType} 
          onSelect={setGoalType} 
          theme={theme} 
        />

        <Caption style={[styles.label, { color: theme.textSecondary }]}>NAME</Caption>
        <TextInput
          style={[styles.input, { color: theme.text, backgroundColor: theme.surface, borderColor: theme.border }]}
          placeholder={goalType === 'Break habit' ? "Smoking, junk food, etc." : "Read for 30m, code, etc."}
          placeholderTextColor={theme.textSecondary}
          value={name}
          onChangeText={setName}
        />

        <Caption style={[styles.label, { color: theme.textSecondary }]}>NOTES (OPTIONAL)</Caption>
        <TextInput
          style={[styles.notesInput, { color: theme.text, backgroundColor: theme.surface, borderColor: theme.border }]}
          placeholder="Why this habit matters or cues..."
          placeholderTextColor={theme.textSecondary}
          value={notes}
          onChangeText={setNotes}
          multiline
        />

        <IconSelector
          selectedIcon={icon}
          onSelectIcon={setIcon}
          theme={theme}
          isBreak={goalType === 'Break habit'}
        />

        {goalType === 'Break habit' && (
          <Body style={{ color: theme.textSecondary, marginTop: 8 }}>
            Break habits track days you avoid them.
          </Body>
        )}

        <Caption style={[styles.label, { color: theme.textSecondary }]}>START DATE</Caption>
        <TouchableOpacity style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, justifyContent: 'center' }]} onPress={() => setShowDatePicker(true)}>
          <Body style={{ color: theme.text }}>
            {format(startDate, 'MMMM d, yyyy')}
          </Body>
        </TouchableOpacity>

        {showDatePicker && Platform.OS !== 'web' && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            onValueChange={(event, selectedDate) => {
              setShowDatePicker(Platform.OS === 'ios');
              if (selectedDate) {
                setStartDate(selectedDate);
              }
            }}
            onDismiss={() => setShowDatePicker(Platform.OS === 'ios')}
          />
        )}

        <View style={[styles.row, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Body style={{ color: theme.text, fontWeight: '500' }}>Every day</Body>
          <Toggle value={everyDay} onValueChange={setEveryDay} theme={theme} />
        </View>

        {!everyDay && (
          <View style={styles.daysRow}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((dayChar, i) => (
              <TouchableOpacity 
                key={i}
                style={[styles.dayCircle, selectedDays.includes(i) ? { backgroundColor: theme.primary, borderColor: theme.primary } : { backgroundColor: theme.surface, borderColor: theme.border }]}
                onPress={() => handleToggleDay(i)}
              >
                <Body style={{ color: selectedDays.includes(i) ? theme.primaryText : theme.textSecondary, fontWeight: 'bold' }}>{dayChar}</Body>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={[styles.row, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Body style={{ color: theme.text, fontWeight: '500' }}>Daily Reminder</Body>
          <Toggle value={reminderEnabled} onValueChange={setReminderEnabled} theme={theme} />
        </View>

        {reminderEnabled && (
          <TouchableOpacity style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, justifyContent: 'center', marginTop: 10, marginBottom: 8 }]} onPress={() => setShowTimePicker(true)}>
            <Body style={{ color: theme.text }}>
              {format(reminderTime, 'h:mm a')}
            </Body>
          </TouchableOpacity>
        )}

        {showTimePicker && Platform.OS !== 'web' && (
          <DateTimePicker
            value={reminderTime}
            mode="time"
            display="default"
            onValueChange={(event, selectedDate) => {
              setShowTimePicker(Platform.OS === 'ios');
              if (selectedDate) {
                setReminderTime(selectedDate);
              }
            }}
            onDismiss={() => setShowTimePicker(Platform.OS === 'ios')}
          />
        )}

        <View style={styles.footer}>
          <Button 
            title="Cancel" 
            onPress={onClose} 
            theme={theme} 
            variant="surface" 
            style={{ flex: 1 }}
          />
          <Button 
            title={habitId ? "Save" : "Add"} 
            onPress={handleSave} 
            theme={theme} 
            variant="primary" 
            style={{ flex: 1 }}
          />
        </View>
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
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
    lineHeight: 22,
    fontSize: 16,
    fontWeight: '600',
    minHeight: 50,
  },
  notesInput: {
    fontFamily: HELVETICA_FONT,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    lineHeight: 20,
    minHeight: 52,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 14,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 4,
  },
  dayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 20,
    marginBottom: 4,
  }
});
