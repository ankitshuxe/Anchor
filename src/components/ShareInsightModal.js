import React, { useState } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  Share,
  Platform,
  TouchableWithoutFeedback,
} from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { format, subDays } from 'date-fns';
import { ShareNetwork, Copy, Check, X, Flame, TrendUp, CheckCircle, Target } from 'phosphor-react-native';
import { useAnchorStore } from '../store/useAnchorStore';
import { LargeTitle, Title, Body, Caption } from './Typography';
import Button from './Button';
import { PressableScale } from '../theme/motion';

export default function ShareInsightModal({ visible, onClose, theme }) {
  const habits = useAnchorStore((state) => state.habits);
  const tasks = useAnchorStore((state) => state.tasks);
  const goals = useAnchorStore((state) => state.goals);
  const userName = useAnchorStore((state) => state.userName);
  const [copied, setCopied] = useState(false);

  if (!visible) return null;

  const bestStreak = Math.max(...habits.map((h) => h.bestStreak || 0), 0);
  const completedTasks = tasks.filter((t) => t.completed).length;
  const completedGoals = goals.filter((g) => g.completed).length;

  const today = new Date();
  const last7 = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(today, 6 - i);
    const str = format(d, 'yyyy-MM-dd');
    const done = habits.filter((h) => (h.completions[str] || 0) > 0).length;
    const pct = habits.length > 0 ? done / habits.length : 0;
    return { label: format(d, 'EEEEE'), pct };
  });

  const weeklyRate =
    habits.length > 0
      ? Math.round((last7.reduce((acc, d) => acc + d.pct, 0) / 7) * 100)
      : 0;

  const shareMessage = [
    `Anchor Progress — ${userName || 'My'} Snapshot`,
    `• Best Streak: ${bestStreak} days`,
    `• 7-Day Habit Consistency: ${weeklyRate}%`,
    `• Tasks Completed: ${completedTasks}/${tasks.length}`,
    `• Goals Achieved: ${completedGoals}/${goals.length}`,
    `Building mindful momentum one day at a time.`,
  ].join('\n');

  const handleNativeShare = async () => {
    try {
      await Share.share({
        message: shareMessage,
        title: 'My Anchor Progress',
      });
    } catch (e) {}
  };

  const handleCopy = async () => {
    try {
      if (Platform.OS === 'web' && navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareMessage);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {}
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.sheet,
                { backgroundColor: theme.background, borderColor: theme.border },
              ]}
            >
              <View style={styles.topRow}>
                <Title color={theme.text} style={styles.sheetTitle}>
                  Shareable Insight
                </Title>
                <PressableScale
                  onPress={onClose}
                  scaleTo={0.9}
                  style={[styles.closeBtn, { backgroundColor: theme.surface }]}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                >
                  <X size={16} color={theme.textSecondary} weight="bold" />
                </PressableScale>
              </View>

              {/* Branded Minimalist Insight Card */}
              <View
                style={[
                  styles.posterCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <View style={styles.posterHeader}>
                  <View style={styles.brandRow}>
                    <View style={[styles.statusDot, { backgroundColor: theme.success }]} />
                    <Caption color={theme.textSecondary} style={styles.posterBrand}>
                      ANCHOR · {format(today, 'MMM d, yyyy').toUpperCase()}
                    </Caption>
                  </View>
                  {userName ? (
                    <View style={[styles.userPill, { backgroundColor: theme.background }]}>
                      <Caption color={theme.text} style={styles.userPillText}>
                        {userName}
                      </Caption>
                    </View>
                  ) : null}
                </View>

                <LargeTitle color={theme.text} style={styles.posterTitle}>
                  Steady progress,{'\n'}every day.
                </LargeTitle>

                <View style={styles.metricsGrid}>
                  <View style={styles.metricsRow}>
                    <View style={[styles.metricBox, { backgroundColor: theme.background }]}>
                      <View style={styles.metricTop}>
                        <Flame size={13} color={theme.warning} weight="fill" />
                        <Caption color={theme.textSecondary} style={styles.metricLabel}>
                          BEST STREAK
                        </Caption>
                      </View>
                      <Title color={theme.text} style={styles.metricVal}>
                        {bestStreak}d
                      </Title>
                    </View>

                    <View style={[styles.metricBox, { backgroundColor: theme.background }]}>
                      <View style={styles.metricTop}>
                        <TrendUp size={13} color={theme.success} weight="bold" />
                        <Caption color={theme.textSecondary} style={styles.metricLabel}>
                          7-DAY RATE
                        </Caption>
                      </View>
                      <Title color={theme.text} style={styles.metricVal}>
                        {weeklyRate}%
                      </Title>
                    </View>
                  </View>

                  <View style={styles.metricsRow}>
                    <View style={[styles.metricBox, { backgroundColor: theme.background }]}>
                      <View style={styles.metricTop}>
                        <CheckCircle size={13} color={theme.info || theme.accent} weight="fill" />
                        <Caption color={theme.textSecondary} style={styles.metricLabel}>
                          TASKS
                        </Caption>
                      </View>
                      <Title color={theme.text} style={styles.metricVal}>
                        {completedTasks}/{tasks.length}
                      </Title>
                    </View>

                    <View style={[styles.metricBox, { backgroundColor: theme.background }]}>
                      <View style={styles.metricTop}>
                        <Target size={13} color={theme.text} weight="bold" />
                        <Caption color={theme.textSecondary} style={styles.metricLabel}>
                          GOALS
                        </Caption>
                      </View>
                      <Title color={theme.text} style={styles.metricVal}>
                        {completedGoals}/{goals.length}
                      </Title>
                    </View>
                  </View>
                </View>

                {/* Dark Dock 7-Day Rhythm Strip */}
                <View style={[styles.rhythmWrap, { backgroundColor: theme.navDockBg || '#000000' }]}>
                  <View style={styles.rhythmHeader}>
                    <Caption color="#A1A1AA" style={styles.rhythmTitle}>
                      7-DAY RHYTHM
                    </Caption>
                    <Caption color={theme.success} style={styles.rhythmPct}>
                      {weeklyRate}% avg
                    </Caption>
                  </View>
                  <Svg width="100%" height={38} viewBox="0 0 210 38">
                    {last7.map((d, idx) => {
                      const h = Math.max(6, Math.round(d.pct * 32));
                      const y = 36 - h;
                      return (
                        <Rect
                          key={idx}
                          x={idx * 30 + 6}
                          y={y}
                          width={18}
                          height={h}
                          rx={5}
                          fill={d.pct > 0 ? theme.success : '#27272A'}
                        />
                      );
                    })}
                  </Svg>
                  <View style={styles.dayLabelsRow}>
                    {last7.map((d, idx) => (
                      <Caption key={idx} color="#71717A" style={styles.dayLabel}>
                        {d.label}
                      </Caption>
                    ))}
                  </View>
                </View>
              </View>

              {/* Share Actions */}
              <View style={styles.actions}>
                {Platform.OS === 'web' && (
                  <Button
                    title={copied ? 'Copied' : 'Copy'}
                    onPress={handleCopy}
                    variant="surface"
                    icon={
                      copied ? (
                        <Check size={16} color={theme.primary} weight="bold" />
                      ) : (
                        <Copy size={16} color={theme.text} weight="regular" />
                      )
                    }
                    theme={theme}
                    style={{ flex: 1 }}
                  />
                )}

                <Button
                  title="Share Insight"
                  onPress={handleNativeShare}
                  variant="primary"
                  icon={<ShareNetwork size={16} color={theme.primaryText} weight="bold" />}
                  theme={theme}
                  style={{ flex: 1.4 }}
                />
              </View>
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
    backgroundColor: 'rgba(19, 19, 19, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  sheet: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 20,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterCard: {
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
    marginBottom: 16,
  },
  posterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  posterBrand: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  userPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  userPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  posterTitle: {
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginBottom: 16,
  },
  metricsGrid: {
    gap: 8,
    marginBottom: 12,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  metricBox: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
  },
  metricTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  metricVal: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  rhythmWrap: {
    borderRadius: 16,
    padding: 14,
  },
  rhythmHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  rhythmTitle: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  rhythmPct: {
    fontSize: 11,
    fontWeight: '700',
  },
  dayLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 6,
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  copyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: 12,
  },
  shareBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
});
