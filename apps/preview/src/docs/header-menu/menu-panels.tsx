import type { ComponentType } from 'react'

import { ComponentsPanel } from './components-panel'
import { DesignPanel } from './design-panel'
import { IconsPanel } from './icons-panel'
import type { MenuName } from './menus'
import { StartPanel } from './start-panel'

// Loaded when somebody comes near the menus, so no page waits for them.
export const menuPanels: Record<MenuName, ComponentType> = {
  components: ComponentsPanel,
  design: DesignPanel,
  icons: IconsPanel,
  start: StartPanel,
}
