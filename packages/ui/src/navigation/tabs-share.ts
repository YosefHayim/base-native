import { createContext } from 'react'

import type { TabsListState, TabsState } from './tabs'

export const SharedTabs = createContext<TabsState | null>(null)

export const SharedTabsList = createContext<TabsListState | null>(null)
