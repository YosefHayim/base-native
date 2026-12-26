import type { ThemeMode } from 'base-native/theme-toggle'
import { useSyncExternalStore } from 'react'

import {
  readBuiltPageTheme,
  readThemeMode,
  subscribeToTheme,
} from './theme-document'

// The same theme as the button at the top of every page shows.
export function usePageTheme(): ThemeMode {
  return useSyncExternalStore(
    subscribeToTheme,
    readThemeMode,
    readBuiltPageTheme,
  )
}
