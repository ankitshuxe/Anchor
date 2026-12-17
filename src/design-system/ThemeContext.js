import React, { createContext, useContext } from 'react';
import { colors, getTheme } from './tokens/colors';

const ThemeContext = createContext({
  scheme: 'light',
  theme: colors.light,
  isDark: false,
});

export function ThemeProvider({ scheme = 'light', theme, children }) {
  const resolvedTheme = theme || getTheme(scheme);
  const isDark = scheme === 'dark';

  return (
    <ThemeContext.Provider value={{ scheme, theme: resolvedTheme, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
