import { useEffect, useState } from 'react'
import { Animated, Easing, StyleSheet } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { IdentityPiece, Unmirrored } from './identity-check-piece'
import {
  type PieceShape,
  type Place,
  pickCorner,
  placeFrame,
  type Size,
} from './identity-check-rules'

interface CameraFrameProps {
  room: Size
  shape: PieceShape
  // The app's camera sees everything it needs.
  isGood: boolean
  isTaken: boolean
}

interface FrameOutline extends Place {
  corner: number
}

// Darkens everything around the thing that is asked for. The opening changes its
// shape, from a card to a face.
export function CameraFrame({
  room,
  shape,
  isGood,
  isTaken,
}: CameraFrameProps) {
  const design = useDesign()
  const outline = useMovingOutline(room, shape)
  const opening = drawOutline(outline)
  const { width, height } = room

  let shadeOpacity = 0.5
  let lineOpacity = 0.75
  let lineWidth = 2

  if (isTaken) {
    shadeOpacity = 0.82
  }

  if (isGood || isTaken) {
    lineOpacity = 1
    lineWidth = 4
  }

  return (
    <Unmirrored aria-hidden={true} pointerEvents="none" style={styles.whole}>
      <Svg height={height} width={width}>
        <Path
          d={`M0 0H${width}V${height}H0Z${opening}`}
          fill={design.viewerBackground}
          fillOpacity={shadeOpacity}
          fillRule="evenodd"
        />
        <Path
          d={opening}
          fill="none"
          stroke={design.viewerInk}
          strokeOpacity={lineOpacity}
          strokeWidth={lineWidth}
        />
      </Svg>

      {shape == 'back' && isTaken == false && (
        <TurningCard frame={placeFrame(room, 'back')} />
      )}
    </Unmirrored>
  )
}

function drawOutline({ left, top, width, height, corner }: FrameOutline) {
  const right = left + width
  const bottom = top + height
  const bend = `A${corner} ${corner} 0 0 1`

  return [
    `M${left + corner} ${top}`,
    `H${right - corner}`,
    `${bend} ${right} ${top + corner}`,
    `V${bottom - corner}`,
    `${bend} ${right - corner} ${bottom}`,
    `H${left + corner}`,
    `${bend} ${left} ${bottom - corner}`,
    `V${top + corner}`,
    `${bend} ${left + corner} ${top}`,
    'Z',
  ].join('')
}

function useMovingOutline(room: Size, shape: PieceShape): FrameOutline {
  const timeScale = useTimeScale()
  const [reachedShape, setReachedShape] = useState(shape)
  const [share, setShare] = useState(0)

  useEffect(
    function moveToShape() {
      if (shape == reachedShape) {
        return
      }

      const progress = new Animated.Value(0)

      progress.addListener(function followProgress({ value }) {
        setShare(value)
      })

      // The outline is drawn anew for every step, which only JavaScript can do.
      const moving = Animated.timing(progress, {
        toValue: 1,
        duration: MOVE_MILLISECONDS * timeScale,
        easing: Easing.bezier(0.3, 0, 0.1, 1),
        useNativeDriver: false,
      })

      moving.start(function rememberShape({ finished }) {
        if (finished) {
          setReachedShape(shape)
          setShare(0)
        }
      })

      return function stopMoving() {
        moving.stop()
        progress.removeAllListeners()
      }
    },
    [reachedShape, shape, timeScale],
  )

  const from = describeOutline(room, reachedShape)
  const to = describeOutline(room, shape)

  function mix(start: number, end: number) {
    return start + (end - start) * share
  }

  return {
    left: mix(from.left, to.left),
    top: mix(from.top, to.top),
    width: mix(from.width, to.width),
    height: mix(from.height, to.height),
    corner: mix(from.corner, to.corner),
  }
}

function describeOutline(room: Size, shape: PieceShape): FrameOutline {
  const frame = placeFrame(room, shape)

  return { ...frame, corner: pickCorner(shape, frame.width) }
}

interface TurningCardProps {
  frame: Place
}

// Shows once what the hand has to do: the card turns over in the frame.
function TurningCard({ frame }: TurningCardProps) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const progress = useAnimatedValue(0)
  const [hasTurned, setHasTurned] = useState(false)

  useEffect(
    function turnOnce() {
      const turning = Animated.timing(progress, {
        toValue: 1,
        duration: TURN_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: canUseNativeDriver(),
      })

      turning.start(function rememberTurn({ finished }) {
        if (finished) {
          setHasTurned(true)
        }
      })

      return function stopTurning() {
        turning.stop()
      }
    },
    [progress, timeScale],
  )

  if (isMotionReduced || hasTurned) {
    return null
  }

  const place = {
    left: frame.left,
    top: frame.top,
    width: frame.width,
    height: frame.height,
  }
  const frontTurn = progress.interpolate({
    inputRange: [0, 0.2, 0.5, 1],
    outputRange: ['0deg', '0deg', '90deg', '90deg'],
  })
  const backTurn = progress.interpolate({
    inputRange: [0, 0.5, 0.75, 1],
    outputRange: ['-90deg', '-90deg', '0deg', '0deg'],
  })
  const opacity = progress.interpolate({
    inputRange: [0, 0.08, 0.85, 1],
    outputRange: [0, 1, 1, 0],
  })

  return (
    <Animated.View style={[styles.turning, place, { opacity }]}>
      <Animated.View
        style={[
          styles.side,
          { transform: [{ perspective: 900 }, { rotateY: frontTurn }] },
        ]}
      >
        <IdentityPiece shape="front" width={frame.width} />
      </Animated.View>
      <Animated.View
        style={[
          styles.side,
          { transform: [{ perspective: 900 }, { rotateY: backTurn }] },
        ]}
      >
        <IdentityPiece shape="back" width={frame.width} />
      </Animated.View>
    </Animated.View>
  )
}

const MOVE_MILLISECONDS = 520
const TURN_MILLISECONDS = 1500

const styles = StyleSheet.create({
  whole: {
    ...StyleSheet.absoluteFill,
  },
  turning: {
    position: 'absolute',
  },
  side: {
    ...StyleSheet.absoluteFill,
  },
})
