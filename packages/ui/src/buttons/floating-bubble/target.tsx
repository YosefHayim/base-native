import { StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { useMovingPose } from '../../hooks/use-moving-pose'
import { CloseIcon } from '../../icons/single/close-glyph'
import { mix } from '../../motion/growing-shape'
import {
  isSpringStill,
  moveSpring,
  type Spring,
} from '../../motion/moving-marker-shape'
import type { BubblePoint } from './rules'

interface FloatingBubbleTargetProps {
  isShown: boolean
  // The bubble lies on it.
  isHit: boolean
  // Where the upper left corner of the bubble stands when it is on it.
  corner: BubblePoint
  bubbleSide: number
}

interface TargetPose {
  rise: Spring
  hit: Spring
}

// Shows where to drop the bubble. It opens into a ring around the bubble.
export function FloatingBubbleTarget({
  isShown,
  isHit,
  corner,
  bubbleSide,
}: FloatingBubbleTargetProps) {
  const styles = useStyles(createStyles)
  const rise = Number(isShown)
  const hit = Number(isShown && isHit)

  const pose = useMovingPose<TargetPose>({
    restingPose: { rise: { at: rise, speed: 0 }, hit: { at: hit, speed: 0 } },
    movePose: function moveTarget({ pose: lastPose, seconds }) {
      return {
        rise: moveSpring({
          spring: lastPose.rise,
          goal: rise,
          stiffness: 320,
          damping: 0.85,
          seconds,
        }),
        hit: moveSpring({
          spring: lastPose.hit,
          goal: hit,
          stiffness: 520,
          damping: 0.6,
          seconds,
        }),
      }
    },
    isStill: function isTargetStill(lastPose) {
      return (
        isShareStill(lastPose.rise, rise) && isShareStill(lastPose.hit, hit)
      )
    },
  })

  if (isShown == false && pose.rise.at < 0.01) {
    return null
  }

  const side = mix(RESTING_SIDE, bubbleSide + RING_ROOM, pose.hit.at)
  const redShare = Math.min(Math.max(pose.hit.at, 0), 1)
  const opacity = Math.min(Math.max(pose.rise.at, 0), 1)

  return (
    <View
      aria-hidden={true}
      style={[
        styles.target,
        {
          left: corner.x + (bubbleSide - side) / 2,
          top: corner.y + (bubbleSide - side) / 2,
          width: side,
          height: side,
          borderRadius: side / 2,
          opacity,
          transform: [{ translateY: (1 - pose.rise.at) * RISE }],
        },
      ]}
    >
      <View style={[styles.hitPlate, { opacity: redShare }]} />
      <CloseIcon color="foreground" height={20} width={20} />
    </View>
  )
}

function isShareStill(share: Spring, goal: number): boolean {
  const spring = {
    at: share.at * RISE,
    speed: share.speed * RISE,
  }

  return isSpringStill(spring, goal * RISE)
}

export const RESTING_SIDE = 52
const RING_ROOM = 18
const RISE = 48

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    target: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
      pointerEvents: 'none',
    },
    hitPlate: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.destructive,
    },
  })

  return styles
}

prepareStyles(createStyles)
