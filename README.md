# Anchor

Minimalist daily planner for tasks, habits, and goals built with Expo and React Native.

## Run Locally

```bash
# Install dependencies
npm install

# Start in Expo Go
npx expo start --go --clear

# Or start for a development build
npx expo start
```

## Build (Android)

```bash
# Local native build (requires Android SDK)
npx expo run:android

# Cloud APK build via EAS
npx eas-cli build --profile development --platform android
```

## Tech Stack

- Expo (~58) & React Native (0.88)
- Zustand + AsyncStorage
- Supabase (optional auth & sync)
- Phosphor Icons & `react-native-svg`
