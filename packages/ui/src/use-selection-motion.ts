import { createContext, useContext } from 'react'

import type { MarkerStrength } from './moving-marker-shape'

// How the app shows a new choice: a marker that stretches on its way and menus
// that grow out of their button, or the quiet change from before.
export type SelectionMotion = 'liquid' | 'classic'

// The one place that answers for the whole app. The app's motion settings fill
// it once they have `selection`.
export const selectionMotionOfApp = createContext<SelectionMotion>('liquid')

export function useSelectionMotion(): SelectionMotion {
  return useContext(selectionMotionOfApp)
}

export function useMarkerStrength(): MarkerStrength {
  const selectionMotion = useSelectionMotion()

  if (selectionMotion == 'classic') {
    return 'classic'
  }

  return 'calm'
}
