import type { ThemeSpread } from 'touchmade/theme-toggle'

import type { SceneName } from './use-all-scenes'

// The one list of what the website shows of the theme button. Every other effect
// and scene is archived: it stays in the kit and keeps working in apps that name
// it, but no page shows it. To bring one back, add its name here.
export const SHOWN_SPREADS: readonly ThemeSpread[] = [
  'circle',
  'soft-circle',
  'fade',
]

export const SHOWN_SCENE_NAMES: readonly SceneName[] = []
