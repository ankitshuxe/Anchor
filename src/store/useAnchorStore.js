import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format, addDays, parseISO } from 'date-fns';
import { NativeModules, Platform } from 'react-native';
import { supabase } from '../lib/supabase';
import Notifications from '../lib/notifications';

let GoogleSigninModule = null;
if (Platform.OS !== 'web') {
  try {
    GoogleSigninModule = require('@react-native-google-signin/google-signin');
  } catch (e) {
    GoogleSigninModule = null;
  }
}

const scheduleHabitNotifications = async (habits, reminderSettings) => {
  if (!Notifications) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const habit of habits) {
      if (habit.reminderTime) {
        const d = new Date(habit.reminderTime);
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Anchor Reminder',
            body: `Time for your habit: ${habit.name}`,
          },
          trigger: {
            type: 'daily',
            hour: d.getHours(),
            minute: d.getMinutes(),
          },
        });
      }
    }

    if (reminderSettings?.morningEnabled && reminderSettings?.morningTime) {
      const m = new Date(reminderSettings.morningTime);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Plan your day',
          body: 'Review today’s tasks and habits in Anchor.',
        },
        trigger: {
          type: 'daily',
          hour: m.getHours(),
          minute: m.getMinutes(),
        },
      });
    }

    if (reminderSettings?.eveningEnabled && reminderSettings?.eveningTime) {
      const e = new Date(reminderSettings.eveningTime);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Evening check-in',
          body: 'Log your remaining habits and wrap up your day.',
        },
        trigger: {
          type: 'daily',
          hour: e.getHours(),
          minute: e.getMinutes(),
        },
      });
    }
  } catch (error) {
    console.log('Failed to schedule notifications', error);
  }
};

const getNextRepeatDate = (dateStr, repeat) => {
  const base = dateStr ? parseISO(dateStr) : new Date();
  if (repeat === 'daily') return format(addDays(base, 1), 'yyyy-MM-dd');
  if (repeat === 'weekly') return format(addDays(base, 7), 'yyyy-MM-dd');
  if (repeat === 'weekdays') {
    let next = addDays(base, 1);
    while (next.getDay() === 0 || next.getDay() === 6) {
      next = addDays(next, 1);
    }
    return format(next, 'yyyy-MM-dd');
  }
  return null;
};

let syncTimeout = null;

const calculateStats = (completions) => {
  const dates = Object.keys(completions).sort();
  const totalCompletions = dates.length;
  if (totalCompletions === 0) return { currentStreak: 0, bestStreak: 0, totalCompletions: 0 };

  let currentStreak = 0;
  let bestStreak = 0;
  let tempStreak = 0;

  let prevDate = null;
  for (let i = 0; i < dates.length; i++) {
    const d = new Date(dates[i]);
    if (!prevDate) {
      tempStreak = 1;
    } else {
      const diff = Math.round((d - prevDate) / 86400000);
      if (diff === 1) {
        tempStreak++;
      } else if (diff > 1) {
        tempStreak = 1;
      }
    }
    if (tempStreak > bestStreak) bestStreak = tempStreak;
    prevDate = d;
  }

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = format(yesterday, 'yyyy-MM-dd');

  if (completions[todayStr] || completions[yesterdayStr]) {
    let checkDateStr = completions[todayStr] ? todayStr : yesterdayStr;
    currentStreak = 0;
    while (completions[checkDateStr]) {
      currentStreak++;
      const prev = new Date(checkDateStr);
      prev.setDate(prev.getDate() - 1);
      checkDateStr = format(prev, 'yyyy-MM-dd');
    }
  }

  return { currentStreak, bestStreak, totalCompletions };
};

const zustandStorage = {
  setItem: async (name, value) => {
    await AsyncStorage.setItem(name, value);
  },
  getItem: async (name) => {
    return await AsyncStorage.getItem(name);
  },
  removeItem: async (name) => {
    await AsyncStorage.removeItem(name);
  },
};

const initialHabits = [
  {
    id: 'habit-1',
    name: 'Drink 8 glasses of water',
    goalType: 'build',
    icon: 'GlassWater',
    tags: ['Consistency'],
    frequency: { type: 'daily' },
    reminderTime: null,
    completions: {},
    currentStreak: 0,
    bestStreak: 0,
    totalCompletions: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-2',
    name: 'Code for 3 h',
    goalType: 'build',
    icon: 'Code',
    tags: ['Discipline', 'Consistency', 'Awareness'],
    frequency: { type: 'daily' },
    reminderTime: null,
    completions: {},
    currentStreak: 0,
    bestStreak: 0,
    totalCompletions: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-3',
    name: 'Junk eating',
    goalType: 'break',
    icon: 'Pizza',
    tags: ['Self-control', 'Awareness'],
    frequency: { type: 'daily' },
    reminderTime: null,
    completions: {},
    currentStreak: 0,
    bestStreak: 0,
    totalCompletions: 0,
    createdAt: new Date().toISOString(),
  },
];

const initialTasks = [
  {
    id: 'task-1',
    title: 'Morning walk · 20 min',
    notes: 'Keep a steady pace outdoors before checking messages.',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '07:30',
    tags: ['Consistency', 'Calm'],
    goalId: 'goal-1',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-2',
    title: 'Plan top 3 priorities',
    notes: 'Review today’s milestones and pick the three most impactful tasks.',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '09:00',
    tags: ['Clarity', 'Focus'],
    goalId: 'goal-2',
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

const initialGoals = [
  {
    id: 'goal-1',
    title: 'Build Daily Energy & Fitness',
    description: 'Stay hydrated, move every morning, and cut back on junk food.',
    category: 'Health',
    targetDate: format(new Date(Date.now() + 30 * 86400000), 'yyyy-MM-dd'),
    milestones: [
      { id: 'ms-1', title: 'Complete 7-day morning walk streak', completed: true },
      { id: 'ms-2', title: 'Hit 8 glasses of water for 14 days', completed: false },
      { id: 'ms-3', title: 'Zero junk food for 2 weeks', completed: false },
    ],
    linkedHabitIds: ['habit-1', 'habit-3'],
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'goal-2',
    title: 'Ship Deep Work Project',
    description: 'Dedicate focused coding blocks every day until launch.',
    category: 'Career',
    targetDate: format(new Date(Date.now() + 21 * 86400000), 'yyyy-MM-dd'),
    milestones: [
      { id: 'ms-4', title: 'Finalize core architecture', completed: true },
      { id: 'ms-5', title: 'Complete UI & navigation flow', completed: false },
      { id: 'ms-6', title: 'Run final QA and release', completed: false },
    ],
    linkedHabitIds: ['habit-2'],
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

export const useAnchorStore = create(
  persist(
    (set, get) => ({
      userName: 'User',
      habits: initialHabits,
      tasks: initialTasks,
      goals: initialGoals,
      themePreference: 'system',
      reviews: {},
      reminderSettings: {
        morningEnabled: false,
        morningTime: new Date(new Date().setHours(8, 30, 0, 0)).toISOString(),
        eveningEnabled: false,
        eveningTime: new Date(new Date().setHours(20, 30, 0, 0)).toISOString(),
      },
      isLoggedIn: true,
      hasSeenOnboarding: false,
      popup: { visible: false, title: '', message: '', actions: [] },
      celebration: { visible: false, title: '', subtitle: '', badge: '' },
      habitModal: { visible: false, habitId: null },
      taskModal: { visible: false, taskId: null, defaultDate: null, defaultGoalId: null },
      goalModal: { visible: false, goalId: null },

      showPopup: (title, message, actions = []) => set({ popup: { visible: true, title, message, actions } }),
      hidePopup: () => set((state) => ({ popup: { ...state.popup, visible: false } })),
      triggerCelebration: (title, subtitle, badge = 'Milestone') =>
        set({ celebration: { visible: true, title, subtitle, badge } }),
      dismissCelebration: () =>
        set((state) => ({ celebration: { ...state.celebration, visible: false } })),
      setHasSeenOnboarding: (status) => set({ hasSeenOnboarding: status }),

      openHabitModal: (habitId = null) => set({ habitModal: { visible: true, habitId } }),
      closeHabitModal: () => set({ habitModal: { visible: false, habitId: null } }),
      openTaskModal: (taskId = null, defaultDate = null, defaultGoalId = null) => set({ taskModal: { visible: true, taskId, defaultDate, defaultGoalId } }),
      closeTaskModal: () => set({ taskModal: { visible: false, taskId: null, defaultDate: null, defaultGoalId: null } }),
      openGoalModal: (goalId = null) => set({ goalModal: { visible: true, goalId } }),
      closeGoalModal: () => set({ goalModal: { visible: false, goalId: null } }),

      addTask: (task) => {
        const newTask = {
          id: `task-${Date.now()}`,
          title: task.title.trim(),
          notes: task.notes?.trim() || '',
          date: task.date || format(new Date(), 'yyyy-MM-dd'),
          time: task.time || null,
          repeat: task.repeat || null,
          importance: task.importance || null,
          goalId: task.goalId || null,
          completed: false,
          spawnedNext: false,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ tasks: [...state.tasks, newTask] }));
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }));
      },

      toggleTask: (id) => {
        set((state) => {
          const target = state.tasks.find((t) => t.id === id);
          if (!target) return state;

          const nextCompleted = !target.completed;
          let spawnedTask = null;

          if (nextCompleted && target.repeat && !target.spawnedNext) {
            const nextDate = getNextRepeatDate(target.date, target.repeat);
            if (nextDate) {
              spawnedTask = {
                ...target,
                id: `task-${Date.now()}-next`,
                date: nextDate,
                completed: false,
                spawnedNext: false,
                createdAt: new Date().toISOString(),
              };
            }
          }

          const updated = state.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  completed: nextCompleted,
                  spawnedNext: spawnedTask ? true : t.spawnedNext,
                }
              : t
          );

          return {
            tasks: spawnedTask ? [...updated, spawnedTask] : updated,
          };
        });
      },

      moveTaskToDate: (id, targetDate) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, date: targetDate } : t
          ),
        }));
      },

      moveAllOverdueToToday: (todayStr) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            !t.completed && t.date && t.date < todayStr
              ? { ...t, date: todayStr }
              : t
          ),
        }));
      },

      dropOverdueTasks: (todayStr) => {
        set((state) => ({
          tasks: state.tasks.filter(
            (t) => !(!t.completed && t.date && t.date < todayStr)
          ),
        }));
      },

      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        }));
      },

      addGoal: (goal) => {
        const milestones = (goal.milestones || []).map((m, idx) => ({
          id: m.id || `ms-${Date.now()}-${idx}`,
          title: m.title.trim(),
          completed: !!m.completed,
        }));
        const allMilestonesDone = milestones.length > 0 && milestones.every((m) => m.completed);
        const newGoal = {
          id: `goal-${Date.now()}`,
          title: goal.title.trim(),
          description: goal.description?.trim() || '',
          category: goal.category || 'Personal',
          targetDate: goal.targetDate || null,
          milestones,
          linkedHabitIds: goal.linkedHabitIds || [],
          completed: allMilestonesDone,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ goals: [...state.goals, newGoal] }));
      },

      updateGoal: (id, updates) => {
        set((state) => ({
          goals: state.goals.map((g) => {
            if (g.id !== id) return g;
            const next = { ...g, ...updates };
            if (updates.milestones && updates.milestones.length > 0) {
              next.completed = updates.milestones.every((m) => m.completed);
            }
            return next;
          }),
        }));
      },

      deleteGoal: (id) => {
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
          tasks: state.tasks.map((t) => (t.goalId === id ? { ...t, goalId: null } : t)),
        }));
      },

      toggleGoalComplete: (id) => {
        let completedGoal = null;
        set((state) => ({
          goals: state.goals.map((g) => {
            if (g.id !== id) return g;
            const nextCompleted = !g.completed;
            if (nextCompleted) completedGoal = g;
            const nextMilestones = g.milestones.map((m) => ({ ...m, completed: nextCompleted }));
            return { ...g, completed: nextCompleted, milestones: nextMilestones };
          }),
        }));
        if (completedGoal) {
          get().triggerCelebration(
            'Goal Achieved!',
            `You completed "${completedGoal.title}".`,
            completedGoal.category || 'Goal'
          );
        }
      },

      toggleGoalMilestone: (goalId, milestoneId) => {
        let completedGoal = null;
        set((state) => ({
          goals: state.goals.map((g) => {
            if (g.id !== goalId) return g;
            const nextMilestones = g.milestones.map((m) =>
              m.id === milestoneId ? { ...m, completed: !m.completed } : m
            );
            const allDone = nextMilestones.length > 0 && nextMilestones.every((m) => m.completed);
            if (allDone && !g.completed) completedGoal = g;
            return { ...g, milestones: nextMilestones, completed: allDone };
          }),
        }));
        if (completedGoal) {
          get().triggerCelebration(
            'Goal Achieved!',
            `All milestones for "${completedGoal.title}" are complete.`,
            completedGoal.category || 'Goal'
          );
        }
      },
      setLoggedIn: (status) => set({ isLoggedIn: status }),
      saveReview: (key, entry) =>
        set((state) => ({
          reviews: {
            ...state.reviews,
            [key]: {
              ...entry,
              updatedAt: new Date().toISOString(),
            },
          },
        })),

      updateReminderSettings: (patch) => {
        const next = { ...get().reminderSettings, ...patch };
        set({ reminderSettings: next });
        scheduleHabitNotifications(get().habits, next);
      },

      setThemePreference: (pref) => set({ themePreference: pref }),

      setUserName: (name) => {
        const firstName = name ? name.trim().split(' ')[0] : 'User';
        set({ userName: firstName });
      },

      addHabit: async (habit) => {
        const newHabit = {
          ...habit,
          id: `habit-${Date.now()}`,
          frequency: habit.frequency || { type: 'daily' },
          reminderTime: habit.reminderTime || null,
          completions: {},
          currentStreak: 0,
          bestStreak: 0,
          totalCompletions: 0,
          createdAt: new Date().toISOString(),
        };
        set((state) => {
          const newHabits = [...state.habits, newHabit];
          scheduleHabitNotifications(newHabits);
          return { habits: newHabits };
        });
        get().syncToWidget();

        if (get().isLoggedIn && get().userName !== 'Guest') {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await supabase.from('habits').insert({
              id: newHabit.id,
              user_id: user.id,
              name: newHabit.name,
              goal_type: newHabit.goalType,
              icon: newHabit.icon,
              tags: newHabit.tags,
              frequency: newHabit.frequency,
              reminder_time: newHabit.reminderTime,
              created_at: newHabit.createdAt,
            });
          }
        }
      },

      updateHabit: async (id, updates) => {
        set((state) => {
          const newHabits = state.habits.map((h) => (h.id === id ? { ...h, ...updates } : h));
          scheduleHabitNotifications(newHabits);
          return { habits: newHabits };
        });
        get().syncToWidget();

        if (get().isLoggedIn && get().userName !== 'Guest') {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await supabase.from('habits').upsert({
              id,
              user_id: user.id,
              name: updates.name,
              goal_type: updates.goalType,
              icon: updates.icon,
              tags: updates.tags,
              frequency: updates.frequency !== undefined ? updates.frequency : get().habits.find((h) => h.id === id)?.frequency,
              reminder_time: updates.reminderTime !== undefined ? updates.reminderTime : get().habits.find((h) => h.id === id)?.reminderTime,
            });
          }
        }
      },

      deleteHabit: async (id) => {
        set((state) => {
          const newHabits = state.habits.filter((h) => h.id !== id);
          scheduleHabitNotifications(newHabits);
          return { habits: newHabits };
        });
        get().syncToWidget();

        if (get().isLoggedIn && get().userName !== 'Guest') {
          await supabase.from('habits').delete().eq('id', id);
        }
      },

      clearAllData: () => {
        set({ habits: [], tasks: [], goals: [] });
        get().syncToWidget();
      },

      deleteUserAccount: async () => {
        try {
          if (get().isLoggedIn && get().userName !== 'Guest') {
            await supabase.rpc('delete_user_account');
            await supabase.auth.signOut();
          }
          try {
            if (GoogleSigninModule?.GoogleSignin?.signOut) {
              await GoogleSigninModule.GoogleSignin.signOut();
            }
          } catch (e) {}
        } catch (error) {
          console.error('Failed to delete user account:', error);
        } finally {
          get().clearAllData();
          set({ isLoggedIn: false, userName: 'User', hasSeenOnboarding: false });
        }
      },

      logout: async () => {
        try {
          if (get().isLoggedIn && get().userName !== 'Guest') {
            await supabase.auth.signOut();
          }
          try {
            if (GoogleSigninModule?.GoogleSignin?.signOut) {
              await GoogleSigninModule.GoogleSignin.signOut();
            }
          } catch (e) {}
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          get().clearAllData();
          set({ isLoggedIn: false, userName: 'User', hasSeenOnboarding: false });
        }
      },

      toggleCompletion: async (id, dateStr) => {
        let wasAdded = false;
        let streakHit = null;

        set((state) => {
          const newHabits = state.habits.map((h) => {
            if (h.id === id) {
              const current = h.completions[dateStr] || 0;
              const newCompletions = { ...h.completions };

              if (current > 0) {
                delete newCompletions[dateStr];
                wasAdded = false;
              } else {
                newCompletions[dateStr] = 1;
                wasAdded = true;
              }

              const stats = calculateStats(newCompletions);
              if (wasAdded && [3, 7, 14, 21, 30, 100].includes(stats.currentStreak)) {
                streakHit = { name: h.name, streak: stats.currentStreak };
              }
              return { ...h, completions: newCompletions, ...stats };
            }
            return h;
          });
          return { habits: newHabits };
        });
        if (streakHit) {
          get().triggerCelebration(
            `${streakHit.streak}-Day Streak!`,
            `Consistency is paying off on "${streakHit.name}".`,
            'Habit Milestone'
          );
        }
        get().syncToWidget();

        if (get().isLoggedIn && get().userName !== 'Guest') {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            if (wasAdded) {
              await supabase.from('habit_completions').insert({
                habit_id: id,
                user_id: user.id,
                completion_date: dateStr,
              });
            } else {
              await supabase
                .from('habit_completions')
                .delete()
                .eq('habit_id', id)
                .eq('user_id', user.id)
                .eq('completion_date', dateStr);
            }
          }
        }
      },

      fetchCloudData: async () => {
        if (!get().isLoggedIn || get().userName === 'Guest') return;

        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) return;

          const [habitsRes, completionsRes] = await Promise.all([
            supabase.from('habits').select('*').eq('user_id', user.id),
            supabase.from('habit_completions').select('habit_id, completion_date').eq('user_id', user.id),
          ]);

          if (habitsRes.error) throw habitsRes.error;
          if (completionsRes.error) throw completionsRes.error;

          const cloudHabits = habitsRes.data.map((h) => {
            const completions = {};
            completionsRes.data
              .filter((c) => c.habit_id === h.id)
              .forEach((c) => {
                completions[c.completion_date] = 1;
              });

            const stats = calculateStats(completions);
            return {
              id: h.id,
              name: h.name,
              goalType: h.goal_type,
              icon: h.icon,
              tags: h.tags,
              frequency: h.frequency || { type: 'daily' },
              reminderTime: h.reminder_time,
              createdAt: h.created_at,
              completions,
              ...stats,
            };
          });

          set({ habits: cloudHabits });
          scheduleHabitNotifications(cloudHabits);
          get().syncToWidget();
        } catch (error) {
          console.error('Failed to fetch cloud data:', error);
        }
      },

      syncToWidget: () => {
        if (syncTimeout) clearTimeout(syncTimeout);
        syncTimeout = setTimeout(() => {
          try {
            const habitsData = get().habits.slice(0, 4).map((h) => {
              const completions = h.totalCompletions || 0;
              return {
                id: h.id,
                name: h.name,
                type: h.goalType === 'break' ? 'avoid' : 'checkoff',
                current: completions,
                target: 0,
                icon: h.icon,
              };
            });

            if (NativeModules.WidgetBridge) {
              NativeModules.WidgetBridge.setWidgetData(JSON.stringify(habitsData));
            }
          } catch (error) {
            console.log('Widget sync failed:', error);
          }
        }, 1000);
      },
    }),
    {
      name: 'anchor-storage',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({
        habits: state.habits,
        tasks: state.tasks,
        goals: state.goals,
        themePreference: state.themePreference,
        reviews: state.reviews,
        reminderSettings: state.reminderSettings,
        userName: state.userName,
        isLoggedIn: state.isLoggedIn,
        hasSeenOnboarding: state.hasSeenOnboarding,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) state.syncToWidget();
      },
    }
  )
);

export const useHabitStore = useAnchorStore;
