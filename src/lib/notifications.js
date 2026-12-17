import { Platform } from 'react-native';
import Constants from 'expo-constants';

const isExpoGo =
  Constants.executionEnvironment === 'storeClient' ||
  Constants.appOwnership === 'expo';

/**
 * Load expo-notifications only in native dev/standalone builds.
 * Loading it on web or inside Expo Go emits unsupported-environment warnings.
 */
const Notifications =
  Platform.OS !== 'web' && !isExpoGo ? require('expo-notifications') : null;

export default Notifications;
