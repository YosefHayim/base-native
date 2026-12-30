import type { ComponentType, ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useReducedTransparency } from '../layout/glass-transparency'
import type { MarkerGoal } from '../motion/moving-marker-shape'

// What a tab bar and tabs tell a drop. The app passes the drop in, so an app
// without one does not get its code.
export interface TabDropProps {
  // The tabs once more, drawn without anything to press.
  children: ReactNode
  goal: MarkerGoal
  row: { width: number; height: number }
  // How the row lays its tabs out, so that the copy lies exactly on them.
  rowStyle: StyleProp<ViewStyle>
  // The color behind the tabs.
  surface: ViewStyle['backgroundColor']
  onMove: (center: number) => void
}

export type TabDrop = ComponentType<TabDropProps>

// With less motion or less transparency the usual mark stays.
export function useShownDrop(drop: TabDrop | undefined): TabDrop | null {
  const isMotionReduced = useReducedMotion()
  const isTransparencyReduced = useReducedTransparency()

  if (drop == null || isMotionReduced || isTransparencyReduced) {
    return null
  }

  return drop
}
