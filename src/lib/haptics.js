import { Platform, Vibration } from 'react-native';

export function triggerHaptic(type = 'light') {
  if (Platform.OS === 'web') return;
  try {
    if (Platform.OS === 'android') {
      Vibration.vibrate(type === 'success' ? 14 : 8);
    }
  } catch (e) {
    // Ignore if vibration permission is unavailable
  }
}
