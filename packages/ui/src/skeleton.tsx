import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'

import { EndlessMove } from './endless-move'
import type { MoveStop } from './endless-move-stops'
import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useReducedMotion } from './use-reduced-motion'

interface SkeletonProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Skeleton({
  children,
  style,
  entrance = 'rise',
}: SkeletonProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()

  return (
    <Entrance preset={entrance}>
      <EndlessMove
        stops={pickPulse(isMotionReduced)}
        style={[looks.plate, style]}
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

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    plate: {
      backgroundColor: theme.secondary,
      borderRadius: theme.radiusMedium,
    },
  })

  return looks
}

const PULSE_HALF_MILLISECONDS = 1000

const still: MoveStop[] = [{ opacity: 1 }]

const pulse: MoveStop[] = [
  { opacity: 1 },
  { opacity: 0.5, milliseconds: PULSE_HALF_MILLISECONDS, curve: 'easeInOut' },
  { opacity: 1, milliseconds: PULSE_HALF_MILLISECONDS, curve: 'easeInOut' },
]

prepareLooks(describeLooks)
