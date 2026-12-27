import { useSyncExternalStore } from 'react'
import type { ThemeMode } from 'touchmade/theme-toggle'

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
