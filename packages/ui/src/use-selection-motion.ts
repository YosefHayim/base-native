import type { SelectionMotion } from './design'
import { useDesign } from './design-provider'
import type { MarkerStrength } from './moving-marker-shape'

// How the marker of a choice moves to the next one in this app, and how menus
// open. With less motion nothing travels, which useMovingPose takes care of.
export function useSelectionMotion(): SelectionMotion {
  const { motion } = useDesign()

  return motion.selection
}

export function useMarkerStrength(): MarkerStrength {
  const selectionMotion = useSelectionMotion()

  if (selectionMotion == 'classic') {
    return 'classic'
  }

  return 'calm'
}
