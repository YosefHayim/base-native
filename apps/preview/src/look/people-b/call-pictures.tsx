import { type ReactNode, useEffect, useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, { G, Path, Rect } from 'react-native-svg'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import { moveTo, useBlinking } from './blinking'
import {
  BehindFigure,
  BodyFigure,
  ClosedLids,
  EyeWhites,
  HeadFigure,
  Irises,
  MouthPieces,
  OverFigure,
  UpperLids,
} from './figure'
import { NoaFaceDetails, NoaHairDetails } from './noa-details'
import { paleLips, SKINS } from './palette'
import { NOA, type Person, YOU } from './person'
import { SPOKEN_SHAPES, type SpokenShape } from './speech'
import { CALL_HEIGHT, CALL_WIDTH, Studio } from './studio'

interface NoaOnCallProps {
  spokenShape: SpokenShape
}

const BREATH_MILLISECONDS = 2100
const BREATH_HEIGHT = -2.4
const MOVE_MILLISECONDS = 1500
// The neck is where a head turns.
const HEAD_PIVOT = '48% 70%'

export function NoaOnCall({ spokenShape }: NoaOnCallProps) {
  const life = useLife()
  const closedness = useBlinking()
  const skin = SKINS[NOA.skin]
  const headLook = {
    transformOrigin: HEAD_PIVOT,
    transform: [
      { translateX: life.turn.interpolate(TURN_TO_SLIDE) },
      { translateY: life.breath.interpolate(BREATH_TO_LIFT) },
      { rotate: life.turn.interpolate(TURN_TO_ANGLE) },
    ],
  }
  const bodyLook = {
    transform: [{ translateY: life.breath.interpolate(BREATH_TO_LIFT) }],
  }
  const gazeLook = { transform: [{ translateX: life.gaze }] }
  const lidLook = { opacity: closedness }

  return (
    <View aria-hidden={true} style={looks.whole}>
      <Studio />
      <Animated.View style={[looks.whole, bodyLook]}>
        <NoaLayer>
          <BodyFigure person={NOA} />
        </NoaLayer>
      </Animated.View>
      <Animated.View style={[looks.whole, headLook]}>
        <NoaLayer>
          <BehindFigure person={NOA} />
          <HeadFigure person={NOA} />
          <NoaFaceDetails />
          <EyeWhites person={NOA} />
        </NoaLayer>
        <Animated.View style={[looks.whole, gazeLook]}>
          <NoaLayer>
            <Irises person={NOA} />
          </NoaLayer>
        </Animated.View>
        <NoaLayer>
          <UpperLids person={NOA} />
        </NoaLayer>
        <Animated.View style={[looks.whole, lidLook]}>
          <NoaLayer>
            <ClosedLids person={NOA} />
          </NoaLayer>
        </Animated.View>
        <NoaLayer>
          <MouthPieces pieces={SPOKEN_SHAPES[spokenShape]} skin={skin} />
          <OverFigure person={NOA} />
          <NoaHairDetails />
        </NoaLayer>
      </Animated.View>
    </View>
  )
}

interface NoaLayerProps {
  children: ReactNode
}

function NoaLayer({ children }: NoaLayerProps) {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
      viewBox={`0 0 ${CALL_WIDTH} ${CALL_HEIGHT}`}
      width="100%"
    >
      <G transform="translate(-14 292) scale(1.95)">{children}</G>
    </Svg>
  )
}

const BREATH_TO_LIFT = { inputRange: [0, 1], outputRange: [0, BREATH_HEIGHT] }
const TURN_TO_SLIDE = { inputRange: [-1, 1], outputRange: [-4, 4] }
const TURN_TO_ANGLE = {
  inputRange: [-1, 1],
  outputRange: ['-1.8deg', '1.8deg'],
}

const FURTHEST_GAZE = 4.6

// Breath, small turns of the head and looks to the side. Each has its own
// uneven clock, so together they never repeat.
function useLife() {
  const isMotionReduced = useReducedMotion()
  const [life] = useState(function createLife() {
    return {
      breath: new Animated.Value(0),
      turn: new Animated.Value(0),
      gaze: new Animated.Value(0),
    }
  })

  useEffect(
    function live() {
      if (isMotionReduced) {
        return undefined
      }

      const breathing = Animated.loop(
        Animated.sequence([
          moveTo(life.breath, 1, BREATH_MILLISECONDS),
          moveTo(life.breath, 0, BREATH_MILLISECONDS * 1.3),
        ]),
      )

      breathing.start()

      let nextTurn = setTimeout(turnHead, 1200)
      let nextLook = setTimeout(lookAside, 3800)

      function turnHead() {
        const side = Math.random() * 2 - 1

        moveTo(life.turn, side, MOVE_MILLISECONDS).start()
        nextTurn = setTimeout(turnHead, 1700 + Math.random() * 2600)
      }

      function lookAside() {
        let side = FURTHEST_GAZE

        if (Math.random() < 0.6) {
          side = -FURTHEST_GAZE
        }

        moveTo(life.gaze, side, 110).start()
        nextLook = setTimeout(lookBack, 700 + Math.random() * 900)
      }

      function lookBack() {
        moveTo(life.gaze, 0, 120).start()
        nextLook = setTimeout(lookAside, 4200 + Math.random() * 5200)
      }

      return function rest() {
        breathing.stop()
        clearTimeout(nextTurn)
        clearTimeout(nextLook)
        life.gaze.setValue(0)
      }
    },
    [isMotionReduced, life],
  )

  return life
}

// The small tile: a room of your own, in the same light.
export function YouOnCall() {
  return (
    <View aria-hidden={true} style={looks.whole}>
      <Svg
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        viewBox="10 -28 180 253"
        width="100%"
      >
        <Rect
          fill={YOU.backdrop.wall}
          height={320}
          width={260}
          x={-20}
          y={-40}
        />
        <Path d="M-20 -40L136 -40L20 280L-20 280Z" fill={YOU.backdrop.lit} />
        <Path d="M150 -30L215 -30L215 66L150 66Z" fill="#8f999f" />
        <Path d="M156 -30L215 -30L215 60L156 60Z" fill="#c4b9ab" />
        <BodyFigure person={YOU} />
        <StillHead person={YOU} />
      </Svg>
    </View>
  )
}

interface StillHeadProps {
  person: Person
}

function StillHead({ person }: StillHeadProps) {
  const skin = paleLips(SKINS[person.skin])

  return (
    <>
      <HeadFigure person={person} />
      <EyeWhites person={person} />
      <Irises person={person} />
      <UpperLids person={person} />
      <MouthPieces pieces={SPOKEN_SHAPES.rest} skin={skin} />
      <OverFigure person={person} />
    </>
  )
}

const looks = StyleSheet.create({
  whole: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
})
