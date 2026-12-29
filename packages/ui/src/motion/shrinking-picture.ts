import type { ViewInstance } from 'react-native'

import type { GrowingPose, ShapeFrame } from './growing-shape'

interface ClosedPanel {
  panel: ViewInstance | null
  isGrown: boolean
  from: ShapeFrame
  to: ShapeFrame
  pose: GrowingPose
}

// On a phone only a second window can draw over the whole app, and it would
// catch the next press. So there the panel is simply gone.
export function shrinkPicture(_closedPanel: ClosedPanel) {}

export function clearShrinkingPicture() {}
