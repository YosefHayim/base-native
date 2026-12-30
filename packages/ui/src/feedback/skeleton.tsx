import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { EndlessMove } from '../motion/endless-move'
import type { MoveStop } from '../motion/endless-move-stops'
import { Entrance, type EntrancePreset } from '../motion/entrance'

interface SkeletonProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Skeleton({ children, style, entrance }: SkeletonProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()

  return (
    <Entrance preset={entrance}>
      <EndlessMove
        stops={pickPulse(isMotionReduced)}
        style={[styles.plate, style]}
      >
        {children}
      </EndlessMove>
    </Entrance>
  )
}

function pickPulse(isMotionReduced: boolean) {
  if (isMotionReduced) {
    return still
  }

  return pulse
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      backgroundColor: design.secondary,
      borderRadius: design.radiusMedium,
    },
  })

  return styles
}

const PULSE_HALF_MILLISECONDS = 1000

const still: MoveStop[] = [{ opacity: 1 }]

const pulse: MoveStop[] = [
  { opacity: 1 },
  { opacity: 0.5, milliseconds: PULSE_HALF_MILLISECONDS, curve: 'easeInOut' },
  { opacity: 1, milliseconds: PULSE_HALF_MILLISECONDS, curve: 'easeInOut' },
]

prepareStyles(createStyles)
