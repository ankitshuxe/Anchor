import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Sparkle, Clock } from 'phosphor-react-native';
import { LargeTitle, Caption, Body } from '../design-system';

export default function TodayHeaderCard({
  title,
  subtitle,
  completedCount = 0,
  totalCount = 0,
  durationLabel = null,
  showStatusPill = false,
  onPress,
  theme,
}) {
  const size = 20;
  const strokeWidth = 2.4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = totalCount > 0 ? Math.min(1, completedCount / totalCount) : 0;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={styles.headerRow}
    >
      <View style={styles.left}>
        <LargeTitle color={theme.text} style={styles.title}>
          {typeof title === 'string' && title.startsWith('/') ? (
            <>
              <Text style={{ color: theme.primary }}>/</Text>
              {title.slice(1)}
            </>
          ) : (
            title
          )}
        </LargeTitle>
        {subtitle ? (
          <Body color={theme.textSecondary} style={styles.subtitle}>
            {subtitle}
          </Body>
        ) : null}
      </View>

      {showStatusPill && (
        <View style={styles.pillsRow}>
          {durationLabel ? (
            <View
              style={[
                styles.statusPill,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              <Clock size={13} color={theme.textSecondary} weight="regular" />
              <Caption color={theme.text} style={styles.pillText}>
                {durationLabel}
              </Caption>
            </View>
          ) : null}

          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <Sparkle size={13} color={theme.primary} weight="fill" />
            <Svg width={size} height={size}>
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={theme.surfaceMuted}
                strokeWidth={strokeWidth}
                fill="none"
              />
              {progress > 0 && (
                <Circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={progress === 1 ? theme.success : theme.primary}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${circumference} ${circumference}`}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="none"
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
              )}
            </Svg>
            <Caption color={theme.text} style={styles.pillText}>
              {completedCount}/{totalCount}
            </Caption>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    paddingTop: 6,
    paddingBottom: 20,
  },
  left: {
    flex: 1,
    paddingRight: 16,
  },
  title: {
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.6,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 19,
  },
  pillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  pillText: {
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '600',
  },
});
