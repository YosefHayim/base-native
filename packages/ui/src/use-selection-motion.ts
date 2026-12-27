import type { MarkerStrength } from './moving-marker-shape'
import type { SelectionMotion } from './theme'
import { useTheme } from './theme-provider'

// How the marker of a choice moves to the next one in this app, and how menus
// open. With less motion nothing travels, which useMovingPose takes care of.
export function useSelectionMotion(): SelectionMotion {
  const { motion } = useTheme()

  return motion.selection
}

export function useMarkerStrength(): MarkerStrength {
  const selectionMotion = useSelectionMotion()

  if (selectionMotion == 'classic') {
    return 'classic'
  }

  return 'calm'
}
