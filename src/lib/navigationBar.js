import { Platform } from 'react-native';

let NavigationBar = null;
try {
  NavigationBar = require('expo-navigation-bar');
} catch {
  NavigationBar = null;
}

/**
 * Configures the Android system navigation bar to match the dark bottom dock.
 * Safely no-ops on iOS/Web or if the native module is not present in the build.
 */
export function applyDarkSystemNavBar() {
  if (Platform.OS !== 'android' || !NavigationBar?.setStyle) return;
  try {
    NavigationBar.setStyle('dark');
  } catch {
    // Ignore if unsupported on current build
  }
}
