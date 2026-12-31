import { createLateParts } from '@/docs/window/late-parts'
import type { DesignSettings } from './settings'

interface LateViewProps {
  settings: DesignSettings
}

// What stands behind the second and the third tab. Together they show most
// components of the kit, so the page answers before they are there. The build
// never draws them: whoever is faster than their script sees an empty place.
export const lateViews = createLateParts<'board' | 'wall', LateViewProps>(
  async function loadView(name) {
    if (name == 'board') {
      const { SettingsBoard } = await import('./settings-board')

      return SettingsBoard
    }

    const { SettingsWall } = await import('./settings-wall')

    return SettingsWall
  },
)
