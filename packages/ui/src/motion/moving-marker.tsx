import { type ReactNode, useEffect, useEffectEvent } from 'react'
import {
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useMovingPose } from '../hooks/use-moving-pose'
import { useMarkerStrength } from '../hooks/use-selection-motion'
import {
  createRestingMarker,
  isMarkerStill,
  type MarkerGoal,
  type MarkerPose,
  type MarkerStrength,
  moveMarker,
  readMarkerBox,
} from './moving-marker-shape'

interface MovingMarkerProps {
  goal: MarkerGoal
  thickness: number
  radius: number
  strength?: MarkerStrength
  // A raised marker is a plate above its track, a quiet one is only a color.
  raised?: boolean
  // Told on every picture where the middle is, so words can change under it.
  onMove?: (center: number) => void
  style?: StyleProp<ViewStyle>
}

interface MarkerPlateProps extends Omit<MovingMarkerProps, 'goal' | 'onMove'> {
  pose: MarkerPose
}

interface MarkerLaneProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MovingMarker({ goal, onMove, ...plate }: MovingMarkerProps) {
  const pose = useMarkerPose(goal, plate.strength)
  const center = (pose.left.at + pose.right.at) / 2

  const tellCenter = useEffectEvent(function tellCenter(nextCenter: number) {
    onMove?.(nextCenter)
  })

  useEffect(
    function followCenter() {
      tellCenter(center)
    },
    [center],
  )

  return <MarkerPlate pose={pose} {...plate} />
}

export function useMarkerPose(
  goal: MarkerGoal,
  strengthOfThisOne?: MarkerStrength,
): MarkerPose {
  const appStrength = useMarkerStrength()
  const strength = strengthOfThisOne ?? appStrength

  return useMovingPose<MarkerPose>({
    restingPose: createRestingMarker(goal),
    movePose: function moveToGoal({ pose, seconds }) {
      return moveMarker({ pose, goal, strength, seconds })
    },
    isStill: function isAtGoal(pose) {
      return isMarkerStill(pose, goal)
    },
  })
}

export function MarkerPlate({
  pose,
  thickness,
  radius,
  strength,
  raised = true,
  style,
}: MarkerPlateProps) {
  const styles = useStyles(createStyles)
  const appStrength = useMarkerStrength()

  const box = readMarkerBox({
    pose,
    thickness,
    strength: strength ?? appStrength,
  })

  return (
    <MarkerLane>
      <View
        style={[
          styles.plate,
          raised && styles.raisedPlate,
          raised && { boxShadow: writeShadow(box.lift) },
          style,
          {
            width: box.width,
            height: box.height,
            borderRadius: Math.min(radius, box.height / 2),
            transform: [{ translateX: box.left }],
          },
        ]}
      >
        {raised && <View style={styles.light} />}
      </View>
    </MarkerLane>
  )
}

// Places are measured from the left. In here left stays left, also where
// reading starts at the right. A browser listens to `dir`, a phone to the style.
export function MarkerLane({ children, style }: MarkerLaneProps) {
  const styles = useStyles(createStyles)
  const isPhone = Platform.OS != 'web'

  return (
    <View
      aria-hidden={true}
      dir="ltr"
      pointerEvents="none"
      style={[styles.lane, isPhone && FROM_THE_LEFT, style]}
    >
      {children}
    </View>
  )
}

const FROM_THE_LEFT = { direction: 'ltr' } as const

function writeShadow(lift: number): string {
  const down = 1 + lift * 3
  const blur = 3 + lift * 9
  const strength = 0.12 + lift * 0.04

  return `0 ${down}px ${blur}px rgba(0, 0, 0, ${strength}), ${EDGE_SHADOW}`
}

const EDGE_SHADOW = '0 0 0 0.5px rgba(0, 0, 0, 0.06)'

// White on the light theme's white changes nothing. On the dark theme it lifts
// the plate off the track, where a shadow can't be seen. More light than this
// would make quiet words on the plate hard to read.
const LIGHT_FROM_ABOVE = 'rgba(255, 255, 255, 0.18)'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    lane: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'flex-start',
      justifyContent: 'center',
    },
    plate: {
      borderCurve: 'continuous',
    },
    raisedPlate: {
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    light: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: LIGHT_FROM_ABOVE,
    },
  })

  return styles
}

prepareStyles(createStyles)
