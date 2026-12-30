import { createContext } from 'react'

import type { TabsListState, TabsState } from './tabs-parts'

export const SharedTabs = createContext<TabsState | null>(null)

export const SharedTabsList = createContext<TabsListState | null>(null)

// Inside the drop the tabs are drawn once more, only to be looked at.
export const DrawnInDrop = createContext(false)
