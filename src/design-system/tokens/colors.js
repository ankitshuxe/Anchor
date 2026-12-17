/**
 * Anchor Design System — Color Tokens
 *
 * Edit `palette` for raw hues or `colors.light` / `colors.dark` for semantic
 * theme mappings. Every screen and component reads from here.
 */

export const palette = {
  white: '#FFFFFF',
  black: '#000000',

  // Zinc neutral scale
  zinc50: '#FAFAFA',
  zinc100: '#F4F4F5',
  zinc200: '#E4E4E7',
  zinc300: '#D4D4D8',
  zinc400: '#A1A1AA',
  zinc500: '#71717A',
  zinc600: '#52525B',
  zinc700: '#3F3F46',
  zinc800: '#27272A',
  zinc900: '#18181B',
  zinc950: '#09090B',

  // Ink / Dock neutrals
  ink900: '#111111',
  dockSurface: '#1C1C1E',
  slate800: '#1E293B',

  // Brand / Accent Blue
  blue50: '#EFF6FF',
  blue400: '#60A5FA',
  blue500: '#3B82F6',
  blue600: '#2563EB',

  // Semantic Status
  green500: '#22C55E',
  green600: '#16A34A',
  yellow400: '#FACC15',
  yellow500: '#EAB308',
  red500: '#EF4444',
  red600: '#DC2626',
};

export const colors = {
  light: {
    // Surfaces
    background: palette.white,
    surface: palette.zinc100,
    surfaceMuted: palette.zinc200,
    card: palette.zinc100,
    cardText: palette.ink900,

    // Typography
    text: palette.ink900,
    textSecondary: palette.zinc500,

    // Borders & Dividers
    border: palette.zinc200,
    borderSubtle: palette.zinc200,
    separator: palette.zinc200,

    // Brand & Accent
    primary: palette.ink900,
    primaryText: palette.white,
    accent: palette.blue600,
    accentLight: palette.blue400,
    highlight: palette.blue50,
    accentSoft: 'rgba(37, 99, 235, 0.12)',

    // Semantic Status
    info: palette.blue600,
    infoSoft: 'rgba(37, 99, 235, 0.12)',
    success: palette.green600,
    successSoft: 'rgba(22, 163, 74, 0.12)',
    warning: palette.yellow500,
    warningSoft: 'rgba(234, 179, 8, 0.14)',
    danger: palette.red600,
    dangerSoft: 'rgba(220, 38, 38, 0.12)',

    // On-color & Overlays
    onColor: palette.white,
    scrim: 'rgba(0, 0, 0, 0.68)',

    // Atmospheric Gradient Stops
    gradientOrange: palette.zinc300,
    gradientYellow: palette.zinc200,
    gradientPeach: palette.zinc100,

    // Navigation & Floating Dock
    navActiveBg: palette.ink900,
    navActiveText: palette.white,
    navDockBg: palette.black,
    navDockPill: palette.dockSurface,
    navDockCircle: palette.dockSurface,
    navDockIcon: palette.white,
    navDockAddBg: palette.white,
    navDockAddIcon: palette.black,

    // Category Tags
    tags: {
      Discipline: palette.ink900,
      Consistency: palette.zinc800,
      Awareness: palette.zinc700,
      'Self-control': palette.zinc900,
      Focus: palette.zinc600,
      Patience: palette.zinc700,
      Calm: palette.zinc500,
      Gratitude: palette.zinc800,
      Clarity: palette.zinc600,
      More: palette.zinc500,
    },
  },
  dark: {
    // Surfaces
    background: palette.zinc950,
    surface: palette.zinc900,
    surfaceMuted: palette.zinc800,
    card: palette.zinc900,
    cardText: palette.zinc50,

    // Typography
    text: palette.zinc50,
    textSecondary: palette.zinc400,

    // Borders & Dividers
    border: palette.zinc800,
    borderSubtle: palette.zinc800,
    separator: palette.zinc800,

    // Brand & Accent
    primary: palette.zinc50,
    primaryText: palette.zinc950,
    accent: palette.blue500,
    accentLight: palette.blue400,
    highlight: palette.slate800,
    accentSoft: 'rgba(59, 130, 246, 0.16)',

    // Semantic Status
    info: palette.blue500,
    infoSoft: 'rgba(59, 130, 246, 0.16)',
    success: palette.green500,
    successSoft: 'rgba(34, 197, 94, 0.16)',
    warning: palette.yellow400,
    warningSoft: 'rgba(250, 204, 21, 0.16)',
    danger: palette.red500,
    dangerSoft: 'rgba(239, 68, 68, 0.16)',

    // On-color & Overlays
    onColor: palette.white,
    scrim: 'rgba(0, 0, 0, 0.68)',

    // Atmospheric Gradient Stops
    gradientOrange: palette.zinc700,
    gradientYellow: palette.zinc800,
    gradientPeach: palette.zinc900,

    // Navigation & Floating Dock
    navActiveBg: palette.zinc50,
    navActiveText: palette.zinc950,
    navDockBg: palette.black,
    navDockPill: palette.dockSurface,
    navDockCircle: palette.dockSurface,
    navDockIcon: palette.white,
    navDockAddBg: palette.white,
    navDockAddIcon: palette.black,

    // Category Tags
    tags: {
      Discipline: palette.zinc50,
      Consistency: palette.zinc200,
      Awareness: palette.zinc300,
      'Self-control': palette.zinc100,
      Focus: palette.zinc400,
      Patience: palette.zinc300,
      Calm: palette.zinc500,
      Gratitude: palette.zinc200,
      Clarity: palette.zinc400,
      More: palette.zinc500,
    },
  },
};

export const getTheme = (scheme = 'light') => colors[scheme] || colors.light;
