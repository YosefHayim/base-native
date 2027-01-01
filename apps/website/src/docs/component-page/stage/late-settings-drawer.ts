import { createLateParts } from '@/docs/window/late-parts'
import type { SettingsDrawerProps } from './settings-drawer'

export const settingsDrawers = createLateParts<'settings', SettingsDrawerProps>(
  async function loadDrawer() {
    const { SettingsDrawer } = await import('./settings-drawer')

    return SettingsDrawer
  },
)
