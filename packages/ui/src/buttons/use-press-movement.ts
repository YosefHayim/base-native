import { useContext } from 'react'
import { useDesign } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { SharedButtonJoint } from './button/joint'
import type { PressMovement } from './press-movements/press-movement'

interface MovementChoice {
  movement: PressMovement | null | undefined
  variant: string | undefined
  // What the app's buttons do when one says nothing.
  usualMovement: PressMovement
}

// The movement a button really has. Null means that it stays still: with less
// motion, as a part of a group with one shared outline, and as a link, which has
// no plate. An app with classic motion moves only where it asks for it.
export function useMovementOfButton({
  movement,
  variant,
  usualMovement,
}: MovementChoice): PressMovement | null {
  const { motion } = useDesign()
  const isMotionReduced = useReducedMotion()
  const isJoined = useContext(SharedButtonJoint) != null

  if (isMotionReduced || isJoined || variant == 'link') {
    return null
  }

  if (movement !== undefined) {
    return movement
  }

  if (motion.selection == 'classic') {
    return null
  }

  return usualMovement
}
