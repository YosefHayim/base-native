import { createContext } from 'react'
import type { Design } from '../design/design'

export interface ButtonJoint {
  isFirst: boolean
  isLast: boolean
  orientation: 'horizontal' | 'vertical'
  partHeight: number
}

interface JoinedLook {
  borderWidth: number
  borderRadius: number
  borderTopStartRadius?: number
  borderTopEndRadius?: number
  borderBottomStartRadius?: number
  borderBottomEndRadius?: number
}

export const SharedButtonJoint = createContext<ButtonJoint | null>(null)

// The group draws the outline, so a joined part has no border of its own and
// is round only where it touches the outside of the group.
export function readJoinedLook(joint: ButtonJoint, design: Design) {
  const isRow = joint.orientation == 'horizontal'
  // Square corners are 0, and a corner can't be smaller than that.
  const outerRadius = Math.max(design.radiusMedium - 1, 0)
  const joinedLook: JoinedLook = { borderWidth: 0, borderRadius: 0 }

  if (joint.isFirst) {
    joinedLook.borderTopStartRadius = outerRadius

    if (isRow) {
      joinedLook.borderBottomStartRadius = outerRadius
    } else {
      joinedLook.borderTopEndRadius = outerRadius
    }
  }

  if (joint.isLast) {
    joinedLook.borderBottomEndRadius = outerRadius

    if (isRow) {
      joinedLook.borderTopEndRadius = outerRadius
    } else {
      joinedLook.borderBottomStartRadius = outerRadius
    }
  }

  return joinedLook
}
