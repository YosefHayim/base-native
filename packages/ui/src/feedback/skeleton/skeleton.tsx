import { type ReactNode, useContext } from 'react'
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { EndlessMove } from '../../motion/endless-move/endless-move'
import type { MoveStop } from '../../motion/endless-move/stops'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { splitPlace } from '../../motion/style-places'
import { SharedPlateLight } from './shared-light'

interface SkeletonProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Skeleton({ children, style, entrance }: SkeletonProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  // Inside a SkeletonGroup one light passes over all plates.
  const plateLight = useContext(SharedPlateLight)
  const isStill = isMotionReduced || plateLight != null
  const { place, look } = splitPlace(style, [
    styles.plate,
    plateLight != null && styles.litPlate,
  ])

  return (
    <Entrance preset={entrance} style={place}>
      <EndlessMove stops={pickPulse(isStill)} style={look}>
        {plateLight}
        {children}
      </EndlessMove>
    </Entrance>
  )
}

function pickPulse(isStill: boolean) {
  if (isStill) {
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
    litPlate: {
      overflow: 'hidden',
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
