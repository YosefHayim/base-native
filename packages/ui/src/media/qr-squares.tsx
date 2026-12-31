import { useEffect, useState } from 'react'
import { Animated, Easing, StyleSheet } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import {
  listDarkSquares,
  planQrChange,
  type QrChange,
  type QrJourney,
  type QrModules,
  type QrSquare,
} from './qr-journeys'

interface ShownCode {
  text: string
  modules: QrModules
}

interface CodeMove {
  from: ShownCode
  to: ShownCode
  change: QrChange
  // Where it goes now: to the new code, or back when somebody changes their mind.
  goal: ShownCode
  // 0 shows the old code and 1 the new one.
  progress: Animated.Value
}

interface QrSquaresProps extends ShownCode {
  color: string
  // The empty edge around the code, in squares.
  quietModules: number
  // The whole picture, in pixels.
  side: number
}

interface SquarePictureProps {
  squares: readonly QrSquare[]
  codeSide: number
  color: string
  quietModules: number
  side: number
}

// The dark squares of a code. With another text they slide to their new places,
// and a camera can read the code as soon as they rest.
export function QrSquares({
  text,
  modules,
  color,
  quietModules,
  side,
}: QrSquaresProps) {
  const timeScale = useTimeScale()
  const [restingCode, setRestingCode] = useState<ShownCode>({ text, modules })
  const [move, setMove] = useState<CodeMove | null>(null)
  const goal = move?.goal ?? restingCode

  if (goal.text != text) {
    setMove(startMove(move, goal, { text, modules }))
  }

  useEffect(
    function moveSquares() {
      if (move == null) {
        return
      }

      const moving = Animated.timing(move.progress, {
        toValue: Number(move.goal.text == move.to.text),
        duration: MOVE_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      moving.start(function rest({ finished }) {
        if (finished) {
          setRestingCode(move.goal)
          setMove(null)
        }
      })

      return function stopMoving() {
        moving.stop()
      }
    },
    [move, timeScale],
  )

  const picture = { color, quietModules, side }

  if (move == null) {
    return (
      <SquarePicture
        {...picture}
        codeSide={restingCode.modules.side}
        squares={listDarkSquares(restingCode.modules)}
      />
    )
  }

  const { from, to, change, progress } = move
  const squareSide = side / (to.modules.side + quietModules * 2)

  const goingAway = progress.interpolate({
    inputRange: [0, 0.6],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })
  const comingUp = progress.interpolate({
    inputRange: [0.4, 1],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  return (
    <>
      <SquarePicture
        {...picture}
        codeSide={to.modules.side}
        squares={change.staying}
      />

      {change.journeys.map(function showJourney(journey) {
        const travel = readTravel(journey, squareSide, progress)

        return (
          <Animated.View
            key={`${journey.across} ${journey.down}`}
            style={[styles.layer, { transform: travel }]}
          >
            <SquarePicture
              {...picture}
              codeSide={to.modules.side}
              squares={journey.squares}
            />
          </Animated.View>
        )
      })}

      <Animated.View style={[styles.layer, { opacity: goingAway }]}>
        <SquarePicture
          {...picture}
          codeSide={from.modules.side}
          squares={change.leaving}
        />
      </Animated.View>

      <Animated.View style={[styles.layer, { opacity: comingUp }]}>
        <SquarePicture
          {...picture}
          codeSide={to.modules.side}
          squares={change.arriving}
        />
      </Animated.View>
    </>
  )
}

function SquarePicture({
  squares,
  codeSide,
  color,
  quietModules,
  side,
}: SquarePictureProps) {
  const drawnModules = codeSide + quietModules * 2
  const path = squares.map(function drawSquare({ x, y }) {
    return `M${x + quietModules} ${y + quietModules}h1v1h-1z`
  })

  return (
    <Svg
      height={side}
      viewBox={`0 0 ${drawnModules} ${drawnModules}`}
      width={side}
    >
      <Path d={path.join('')} fill={color} />
    </Svg>
  )
}

// Dining room, Garden and quickly Dining room again: the squares turn around
// where they are, and with one more press they turn around once more.
function startMove(
  lastMove: CodeMove | null,
  shownCode: ShownCode,
  nextCode: ShownCode,
): CodeMove {
  if (lastMove != null && lastMove.from.text == nextCode.text) {
    return { ...lastMove, goal: lastMove.from }
  }

  if (lastMove != null && lastMove.to.text == nextCode.text) {
    return { ...lastMove, goal: lastMove.to }
  }

  return {
    from: shownCode,
    to: nextCode,
    change: planQrChange(shownCode.modules, nextCode.modules),
    goal: nextCode,
    progress: new Animated.Value(0),
  }
}

// The squares are drawn where they arrive, so they start one journey back.
function readTravel(
  { across, down }: QrJourney,
  squareSide: number,
  progress: Animated.Value,
) {
  return [
    {
      translateX: progress.interpolate({
        inputRange: [0, 1],
        outputRange: [-across * squareSide, 0],
      }),
    },
    {
      translateY: progress.interpolate({
        inputRange: [0, 1],
        outputRange: [-down * squareSide, 0],
      }),
    },
  ]
}

const MOVE_MILLISECONDS = 560

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
})
