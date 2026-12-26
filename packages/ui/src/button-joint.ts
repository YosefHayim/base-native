import { createContext } from 'react'

import { theme } from './theme'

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

export const sharedButtonJoint = createContext<ButtonJoint | null>(null)

// The group draws the outline, so a joined part has no border of its own and
// is round only where it touches the outside of the group.
export function readJoinedLook(joint: ButtonJoint) {
  const isRow = joint.orientation == 'horizontal'
  const outerRadius = theme.radiusMedium - 1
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
