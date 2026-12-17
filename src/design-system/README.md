# Anchor Design System

Single source of truth for all visual tokens and core UI primitives. Edit files in `src/design-system/` to update colors, typography, spacing, motion, or core components across the entire app.

## Structure

- `tokens/colors.js` — Raw `palette` hues, semantic `colors.light` and `colors.dark` themes, and `getTheme(scheme)`.
- `tokens/typography.js` — Web Google Fonts loader (`Outfit`, `Playfair Display`), `FONT_FAMILY`, `FONT_WEIGHTS`, and `TYPE_SCALE`.
- `tokens/spacing.js` — `SPACING`, `RADII`, `BORDERS`, and `LAYOUT`.
- `tokens/motion.js` — `MOTION` timing/spring presets, `animateLayout`, `PressableScale`, `FadeSlideIn`, and `AnimatedCheckbox`.
- `ThemeContext.js` — `ThemeProvider` and `useTheme()` hook.
- `components/` — Core UI primitives:
  - `Typography.js` (`LargeTitle`, `EditorialAccent`, `Heading`, `Subheading`, `Title`, `Body`, `Caption`)
  - `Button.js`
  - `Card.js`
  - `Badge.js`
  - `Toggle.js`
  - `SegmentedControl.js`
  - `FilterPills.js`
  - `BottomSheet.js`
  - `PopupSheet.js`
  - `EmptyState.js`

## Usage

```js
import {
  colors,
  SPACING,
  RADII,
  TYPE_SCALE,
  Button,
  Card,
  Badge,
  Title,
  Body,
  PressableScale,
} from '../design-system';
```
