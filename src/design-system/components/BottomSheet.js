import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Animated,
  PanResponder,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
} from 'react-native';
import { MOTION, USE_NATIVE_DRIVER, triggerHaptic } from '../tokens/motion';
import { RADII, SPACING, BORDERS } from '../tokens/spacing';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function BottomSheet({ visible, onClose, children, theme }) {
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [showModal, setShowModal] = useState(visible);

  useEffect(() => {
    if (visible) {
      setShowModal(true);
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: SCREEN_HEIGHT,
          duration: MOTION.duration.sheetOpen,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: MOTION.duration.sheetClose,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start(() => {
        setShowModal(false);
      });
    }
  }, [visible]);

  const handleShow = () => {
    translateY.setValue(SCREEN_HEIGHT);
    opacity.setValue(0);
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: USE_NATIVE_DRIVER,
        ...MOTION.spring.sheet,
      }),
      Animated.timing(opacity, {
        toValue: 0.68,
        duration: MOTION.duration.sheetOpen,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (e, gestureState) => {
        return (
          Math.abs(gestureState.dy) > 15 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx)
        );
      },
      onPanResponderMove: (e, gestureState) => {
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (e, gestureState) => {
        if (gestureState.dy > 150 || gestureState.vy > 1.5) {
          triggerHaptic('light');
          onClose();
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: USE_NATIVE_DRIVER,
            damping: MOTION.spring.sheet.damping,
            stiffness: MOTION.spring.sheet.stiffness,
          }).start();
        }
      },
    })
  ).current;

  return (
    <Modal
      visible={showModal}
      animationType="none"
      transparent
      onRequestClose={onClose}
      onShow={handleShow}
      hardwareAccelerated={true}
      statusBarTranslucent={true}
    >
      <View style={{ flex: 1, width: '100%', height: '100%' }}>
        <TouchableWithoutFeedback onPress={onClose}>
          <Animated.View
            style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity }]}
          />
        </TouchableWithoutFeedback>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.overlay, { zIndex: 2 }]}
          pointerEvents="box-none"
        >
          <Animated.View
            style={[
              styles.sheet,
              {
                backgroundColor: theme.background,
                borderTopColor: theme.border,
                borderTopWidth: BORDERS.thin,
                transform: [{ translateY }],
              },
            ]}
            {...panResponder.panHandlers}
          >
            <View style={styles.handleContainer}>
              <View
                style={[
                  styles.handle,
                  { backgroundColor: theme.textSecondary, opacity: 0.4 },
                ]}
              />
            </View>
            {children}
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject },
  sheet: {
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    paddingHorizontal: SPACING.sheetPaddingHorizontal,
    paddingBottom: SPACING.sheetPaddingBottom,
    maxHeight: '92%',
  },
  handleContainer: {
    alignItems: 'center',
    paddingTop: SPACING.md,
    paddingBottom: 18,
    width: '100%',
  },
  handle: { width: 38, height: 4, borderRadius: 2 },
});
