import { createContext } from 'react'
import type { Design } from '../../design/design/design'
import type { ButtonSize } from './button'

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

type ReadControlHeight = (design: Design, size?: ButtonSize) => number

// A group joins its children only when all of them can share one outline. Each
// control that can hands itself over when its file is loaded, with how tall it
// is, so a group brings along no control that the app doesn't use. An app's own
// copy of a button joins in the same way.
export const joinableControls = new Map<unknown, ReadControlHeight>()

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

interface JoinedPlate {
  joint: ButtonJoint
  design: Design
  height: number
  labelColor: string
}

export function readJoinedButtonLook({
  joint,
  design,
  height,
  labelColor,
}: JoinedPlate) {
  const joinedLook = readJoinedLook(joint, design)

  return {
    ...joinedLook,
    // The group's outline takes one pixel above and one below.
    height: height - 2,
    // The focus ring is drawn inward, so a neighbour can't hide it.
    outlineColor: labelColor,
    outlineOffset: -3,
  }
}
