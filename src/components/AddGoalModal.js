import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { addDays, format } from 'date-fns';
import { Plus, X, Check } from 'phosphor-react-native';
import { useAnchorStore } from '../store/useAnchorStore';
import BottomSheet from './BottomSheet';
import Button from './Button';
import { Title, Body, Caption, HELVETICA_FONT } from './Typography';

const CATEGORIES = ['Personal', 'Health', 'Career', 'Learning', 'Finance'];

export default function AddGoalModal({ visible, onClose, theme, goalId }) {
  const goals = useAnchorStore((state) => state.goals);
  const habits = useAnchorStore((state) => state.habits);
  const addGoal = useAnchorStore((state) => state.addGoal);
  const updateGoal = useAnchorStore((state) => state.updateGoal);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Personal');
  const [targetDate, setTargetDate] = useState(
    format(addDays(new Date(), 30), 'yyyy-MM-dd')
  );
  const [milestones, setMilestones] = useState([]);
  const [milestoneDraft, setMilestoneDraft] = useState('');
  const [linkedHabitIds, setLinkedHabitIds] = useState([]);

  useEffect(() => {
    if (!visible) return;
    if (goalId) {
      const existing = goals.find((g) => g.id === goalId);
      if (existing) {
        setTitle(existing.title);
        setDescription(existing.description || '');
        setCategory(existing.category || 'Personal');
        setTargetDate(existing.targetDate || null);
        setMilestones(existing.milestones || []);
        setLinkedHabitIds(existing.linkedHabitIds || []);
        setMilestoneDraft('');
        return;
      }
    }
    setTitle('');
    setDescription('');
    setCategory('Personal');
    setTargetDate(format(addDays(new Date(), 30), 'yyyy-MM-dd'));
    setMilestones([]);
    setLinkedHabitIds([]);
    setMilestoneDraft('');
  }, [visible, goalId]);

  const handleAddMilestone = () => {
    const trimmed = milestoneDraft.trim();
    if (!trimmed) return;
    setMilestones((prev) => [
      ...prev,
      { id: `ms-${Date.now()}-${prev.length}`, title: trimmed, completed: false },
    ]);
    setMilestoneDraft('');
  };

  const handleRemoveMilestone = (id) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
  };

  const handleToggleHabit = (id) => {
    setLinkedHabitIds((prev) =>
      prev.includes(id) ? prev.filter((h) => h !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    if (!title.trim()) return;
    const finalMilestones = [...milestones];
    if (milestoneDraft.trim()) {
      finalMilestones.push({
        id: `ms-${Date.now()}-last`,
        title: milestoneDraft.trim(),
        completed: false,
      });
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      targetDate,
      milestones: finalMilestones,
      linkedHabitIds,
    };

    if (goalId) {
      updateGoal(goalId, payload);
    } else {
      addGoal(payload);
    }
    onClose();
  };

  const dateOptions = [
    { label: '2 Weeks', value: format(addDays(new Date(), 14), 'yyyy-MM-dd') },
    { label: '1 Month', value: format(addDays(new Date(), 30), 'yyyy-MM-dd') },
    { label: '3 Months', value: format(addDays(new Date(), 90), 'yyyy-MM-dd') },
    { label: 'No Deadline', value: null },
  ];

  return (
    <BottomSheet visible={visible} onClose={onClose} theme={theme}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Title color={theme.text} style={{ fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.4, marginBottom: 16 }}>
          {goalId ? 'Edit goal' : 'New goal'}
        </Title>

        <Caption color={theme.textSecondary} style={styles.label}>
          GOAL TITLE
        </Caption>
        <TextInput
          style={[styles.input, { color: theme.text, backgroundColor: theme.surface, borderColor: theme.border }]}
          placeholder="e.g., Run a 5K, Launch side project"
          placeholderTextColor={theme.textSecondary}
          value={title}
          onChangeText={setTitle}
          autoFocus={!goalId}
        />

        <Caption color={theme.textSecondary} style={styles.label}>
          WHY / DESCRIPTION (OPTIONAL)
        </Caption>
        <TextInput
          style={[styles.notesInput, { color: theme.text, backgroundColor: theme.surface, borderColor: theme.border }]}
          placeholder="What does achieving this look like?"
          placeholderTextColor={theme.textSecondary}
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Caption color={theme.textSecondary} style={styles.label}>
          CATEGORY
        </Caption>
        <View style={styles.chipRow}>
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primary : theme.surfaceMuted,
                  },
                ]}
              >
                <Caption color={active ? theme.primaryText : theme.textSecondary}>
                  {cat}
                </Caption>
              </TouchableOpacity>
            );
          })}
        </View>

        <Caption color={theme.textSecondary} style={styles.label}>
          TARGET HORIZON
        </Caption>
        <View style={styles.chipRow}>
          {dateOptions.map((opt) => {
            const active = targetDate === opt.value;
            return (
              <TouchableOpacity
                key={opt.label}
                onPress={() => setTargetDate(opt.value)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.navActiveBg : theme.surfaceMuted,
                  },
                ]}
              >
                <Caption color={active ? theme.navActiveText : theme.textSecondary}>
                  {opt.label}
                </Caption>
              </TouchableOpacity>
            );
          })}
        </View>

        <Caption color={theme.textSecondary} style={styles.label}>
          MILESTONES
        </Caption>
        <View style={[styles.milestoneAddRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <TextInput
            style={[styles.milestoneInput, { color: theme.text }]}
            placeholder="Add a step or milestone..."
            placeholderTextColor={theme.textSecondary}
            value={milestoneDraft}
            onChangeText={setMilestoneDraft}
            onSubmitEditing={handleAddMilestone}
            returnKeyType="done"
          />
          <TouchableOpacity
            onPress={handleAddMilestone}
            style={[styles.addMsBtn, { backgroundColor: theme.accentSoft }]}
          >
            <Plus size={16} color={theme.primary} weight="bold" />
          </TouchableOpacity>
        </View>

        {milestones.map((ms) => (
          <View
            key={ms.id}
            style={[styles.msItem, { borderBottomColor: theme.border }]}
          >
            <Body color={theme.text} style={{ flex: 1, fontSize: 13 }}>
              • {ms.title}
            </Body>
            <TouchableOpacity onPress={() => handleRemoveMilestone(ms.id)}>
              <X size={15} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
        ))}

        {habits.length > 0 && (
          <>
            <Caption color={theme.textSecondary} style={styles.label}>
              LINK HABITS (OPTIONAL)
            </Caption>
            <View style={styles.chipRow}>
              {habits.map((h) => {
                const active = linkedHabitIds.includes(h.id);
                return (
                  <TouchableOpacity
                    key={h.id}
                    onPress={() => handleToggleHabit(h.id)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? theme.accentSoft : theme.surfaceMuted,
                        borderWidth: active ? 1 : 0,
                        borderColor: theme.primary,
                      },
                    ]}
                  >
                    {active && <Check size={11} color={theme.primary} weight="bold" />}
                    <Caption color={active ? theme.primary : theme.textSecondary}>
                      {h.name}
                    </Caption>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        <View style={styles.actions}>
          <Button
            title="Cancel"
            onPress={onClose}
            theme={theme}
            variant="surface"
            style={{ flex: 1 }}
          />
          <Button
            title={goalId ? 'Save' : 'Create goal'}
            onPress={handleSave}
            theme={theme}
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
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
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
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  milestoneAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 8,
  },
  milestoneInput: {
    flex: 1,
    fontFamily: HELVETICA_FONT,
    fontSize: 14,
    paddingVertical: 6,
  },
  addMsBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  msItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 22,
    marginBottom: 8,
  },
});
