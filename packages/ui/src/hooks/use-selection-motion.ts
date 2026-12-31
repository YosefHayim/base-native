import type { SelectionMotion } from '../design/design/design'
import { useDesign } from '../design/design-provider'
import type { MarkerStrength } from '../motion/moving-marker-shape'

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
