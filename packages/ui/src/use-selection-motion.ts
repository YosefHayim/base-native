import type { SelectionMotion } from './theme'
import { useTheme } from './theme-provider'

// How the marker of a choice moves to the next one in this app. With less
// motion it does not travel at all, which useTimeScale takes care of.
export function useSelectionMotion(): SelectionMotion {
  const { motion } = useTheme()

  return motion.selection
}
