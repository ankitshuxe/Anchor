import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Path, Rect, Line } from 'react-native-svg';
import { Title, Body } from './Typography';
import Button from './Button';

function EmptyGraphic({ type, theme }) {
  const ink = theme.text;
  const muted = theme.textSecondary;
  const cardBg = theme.background;
  const surface = theme.surface;
  const surfaceMuted = theme.surfaceMuted;
  const border = theme.border;
  const success = theme.success;
  const info = theme.info || theme.primary;

  if (type === 'habits') {
    return (
      <Svg width={136} height={108} viewBox="0 0 136 108" fill="none">
        {/* Soft ambient backdrop */}
        <Circle cx={68} cy={54} r={44} fill={surface} />
        <Circle cx={26} cy={30} r={3} fill={border} />
        <Circle cx={112} cy={78} r={2.5} fill={border} />

        {/* Back ghost card */}
        <Rect
          x={26}
          y={26}
          width={84}
          height={46}
          rx={12}
          fill={surfaceMuted}
          transform="rotate(-4 68 49)"
        />

        {/* Foreground habit rhythm card */}
        <Rect
          x={24}
          y={32}
          width={88}
          height={48}
          rx={12}
          fill={cardBg}
          stroke={border}
          strokeWidth={1.2}
        />

        {/* Header skeleton */}
        <Rect x={34} y={42} width={34} height={5} rx={2.5} fill={ink} opacity={0.85} />
        <Rect x={34} y={51} width={22} height={3.5} rx={1.75} fill={muted} opacity={0.4} />

        {/* 5-day consistency dots */}
        <Circle cx={38} cy={67} r={4.5} fill={success} />
        <Circle cx={53} cy={67} r={4.5} fill={success} />
        <Circle cx={68} cy={67} r={4.5} fill={success} />
        <Circle cx={83} cy={67} r={4.5} fill={surfaceMuted} />
        <Circle cx={98} cy={67} r={4.5} fill={surfaceMuted} />

        {/* Floating progress ring badge */}
        <Circle cx={102} cy={34} r={14} fill={cardBg} stroke={border} strokeWidth={1.2} />
        <Circle cx={102} cy={34} r={8.5} stroke={surfaceMuted} strokeWidth={2.5} />
        <Path
          d="M102 25.5 A 8.5 8.5 0 1 1 94.5 38"
          stroke={success}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  if (type === 'goals') {
    return (
      <Svg width={136} height={108} viewBox="0 0 136 108" fill="none">
        {/* Soft ambient backdrop */}
        <Circle cx={68} cy={54} r={44} fill={surface} />
        <Circle cx={24} cy={74} r={2.5} fill={border} />

        {/* Back card */}
        <Rect
          x={24}
          y={34}
          width={86}
          height={48}
          rx={12}
          fill={surfaceMuted}
          transform="rotate(3 67 58)"
        />

        {/* Foreground goal progress card */}
        <Rect
          x={24}
          y={30}
          width={88}
          height={50}
          rx={12}
          fill={cardBg}
          stroke={border}
          strokeWidth={1.2}
        />

        {/* Goal title & subtitle */}
        <Rect x={34} y={40} width={40} height={5} rx={2.5} fill={ink} opacity={0.85} />
        <Rect x={34} y={49} width={26} height={3.5} rx={1.75} fill={muted} opacity={0.4} />

        {/* Progress track with dark base + green boost */}
        <Rect x={34} y={63} width={68} height={5} rx={2.5} fill={surfaceMuted} />
        <Rect x={34} y={63} width={38} height={5} rx={2.5} fill={ink} />
        <Rect x={74} y={63} width={10} height={5} rx={2.5} fill={success} />

        {/* Precision target badge */}
        <Circle cx={102} cy={32} r={14} fill={cardBg} stroke={border} strokeWidth={1.2} />
        <Circle cx={102} cy={32} r={9} stroke={ink} strokeWidth={1.6} opacity={0.85} />
        <Circle cx={102} cy={32} r={5} stroke={info} strokeWidth={1.6} />
        <Circle cx={102} cy={32} r={2} fill={info} />
      </Svg>
    );
  }

  if (type === 'search') {
    return (
      <Svg width={136} height={108} viewBox="0 0 136 108" fill="none">
        <Circle cx={68} cy={54} r={42} fill={surface} />
        {/* Faint list lines behind lens */}
        <Rect x={34} y={36} width={68} height={6} rx={3} fill={surfaceMuted} />
        <Rect x={34} y={48} width={52} height={6} rx={3} fill={surfaceMuted} />
        <Rect x={34} y={60} width={60} height={6} rx={3} fill={surfaceMuted} />

        {/* Magnifying glass */}
        <Circle cx={64} cy={50} r={17} fill={cardBg} stroke={ink} strokeWidth={2.4} />
        <Circle cx={64} cy={50} r={11} fill={surface} opacity={0.6} />
        <Line
          x1={76.5}
          y1={62.5}
          x2={89}
          y2={75}
          stroke={ink}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  // Default: tasks
  return (
    <Svg width={136} height={108} viewBox="0 0 136 108" fill="none">
      {/* Soft ambient backdrop */}
      <Circle cx={68} cy={54} r={44} fill={surface} />
      <Circle cx={110} cy={30} r={2.5} fill={border} />

      {/* Tilted back card */}
      <Rect
        x={28}
        y={24}
        width={80}
        height={56}
        rx={12}
        fill={surfaceMuted}
        transform="rotate(-5 68 52)"
      />

      {/* Foreground task card */}
      <Rect
        x={26}
        y={26}
        width={84}
        height={56}
        rx={12}
        fill={cardBg}
        stroke={border}
        strokeWidth={1.2}
      />

      {/* Row 1: Completed item */}
      <Rect x={36} y={37} width={13} height={13} rx={4} fill={success} />
      <Path
        d="M39.5 43.5 L41.8 45.8 L46 41"
        stroke="#FFFFFF"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Rect x={55} y={39} width={38} height={4.5} rx={2.25} fill={ink} opacity={0.85} />
      <Rect x={55} y={46} width={24} height={3} rx={1.5} fill={muted} opacity={0.35} />

      {/* Row 2: Pending item */}
      <Rect
        x={36}
        y={58}
        width={13}
        height={13}
        rx={4}
        fill={cardBg}
        stroke={border}
        strokeWidth={1.4}
      />
      <Rect x={55} y={60} width={32} height={4.5} rx={2.25} fill={muted} opacity={0.45} />
      <Rect x={55} y={67} width={18} height={3} rx={1.5} fill={surfaceMuted} />

      {/* Floating + badge */}
      <Circle cx={104} cy={76} r={12} fill={ink} />
      <Line x1={104} y1={71.5} x2={104} y2={80.5} stroke={cardBg} strokeWidth={2} strokeLinecap="round" />
      <Line x1={99.5} y1={76} x2={108.5} y2={76} stroke={cardBg} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export default function EmptyState({
  type = 'tasks',
  title,
  subtitle,
  actionLabel,
  onAction,
  theme,
}) {
  return (
    <View style={styles.container}>
      <EmptyGraphic type={type} theme={theme} />
      <Title color={theme.text} style={styles.title}>
        {title}
      </Title>
      {subtitle ? (
        <Body color={theme.textSecondary} style={styles.subtitle}>
          {subtitle}
        </Body>
      ) : null}

      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="primary"
          size="sm"
          pill
          theme={theme}
          style={{ marginTop: 16 }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 26,
    paddingHorizontal: 16,
  },
  title: {
    marginTop: 10,
    fontSize: 16,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    textAlign: 'center',
    maxWidth: 260,
  },
  actionBtn: {
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 18,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
