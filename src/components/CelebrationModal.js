import React, { useEffect, useRef } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  Animated,
  TouchableWithoutFeedback,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { ShareNetwork } from 'phosphor-react-native';
import { LargeTitle, Body, Caption, Title } from './Typography';
import Button from './Button';
import { USE_NATIVE_DRIVER } from '../theme/motion';

export default function CelebrationModal({
  visible,
  title,
  subtitle,
  badge,
  onShare,
  onClose,
  theme,
}) {
  const scaleAnim = useRef(new Animated.Value(0.84)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0.84);
      opacityAnim.setValue(0);
      ringScale.setValue(0.6);

      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          speed: 18,
          bounciness: 9,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(ringScale, {
          toValue: 1,
          speed: 14,
          bounciness: 10,
          delay: 60,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                styles.card,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  opacity: opacityAnim,
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              {/* Animated Botanical Sparkle Emblem */}
              <Animated.View style={{ transform: [{ scale: ringScale }] }}>
                <Svg width={96} height={96} viewBox="0 0 96 96">
                  <Circle cx={48} cy={48} r={42} fill={theme.surfaceMuted} />
                  <Circle cx={48} cy={48} r={28} fill={theme.primary} />
                  <Path
                    d="M36 48 L44 56 L60 40"
                    stroke={theme.primaryText}
                    strokeWidth={3.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  {/* Sparkle accents */}
                  <Circle cx={16} cy={24} r={3.5} fill={theme.primary} opacity={0.55} />
                  <Circle cx={82} cy={28} r={4} fill={theme.primary} opacity={0.45} />
                  <Circle cx={20} cy={74} r={2.5} fill={theme.text} opacity={0.25} />
                  <Circle cx={78} cy={72} r={3} fill={theme.primary} opacity={0.6} />
                </Svg>
              </Animated.View>

              {badge ? (
                <View style={[styles.badgePill, { backgroundColor: theme.accentSoft }]}>
                  <Caption color={theme.primary} style={styles.badgeText}>
                    {badge}
                  </Caption>
                </View>
              ) : null}

              <LargeTitle color={theme.text} style={styles.title}>
                {title || 'Milestone Reached'}
              </LargeTitle>

              {subtitle ? (
                <Body color={theme.textSecondary} style={styles.subtitle}>
                  {subtitle}
                </Body>
              ) : null}

              <View style={styles.actions}>
                {onShare && (
                  <Button
                    title="Share"
                    onPress={onShare}
                    variant="surface"
                    icon={<ShareNetwork size={16} color={theme.text} weight="regular" />}
                    theme={theme}
                    style={{ flex: 1 }}
                  />
                )}

                <Button
                  title="Continue"
                  onPress={onClose}
                  variant="primary"
                  theme={theme}
                  style={{ flex: 1 }}
                />
              </View>
            </Animated.View>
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
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 24,
    alignItems: 'center',
  },
  badgePill: {
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 12,
    fontSize: 28,
    lineHeight: 34,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
    width: '100%',
  },
  shareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: 12,
  },
  continueBtn: {
    flex: 1.3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 12,
  },
});
