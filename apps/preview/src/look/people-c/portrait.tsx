import { memo } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'

import { GROUNDS } from './palettes'
import type { Detail } from './pen'
import type { Person } from './people'
import {
  Beard,
  BehindHead,
  Body,
  ClosedLids,
  Eyes,
  Features,
  Head,
  Mouth,
  OverHead,
  type PartProps,
  useSafeId,
} from './portrait-parts'
import { readBlinkLooks, useBlinking } from './use-life'

interface PortraitProps {
  person: Person
  // How wide it is on the screen, in points.
  side: number
  blinks?: boolean
}

interface Sheet {
  viewBox: string
  detail: Detail
  boldness: number
  // How far down the picture the eyes are, from 0 to 96.
  eyeLine: number
}

// One person in a circle, drawn with more or fewer lines for its size.
export const Portrait = memo(function Portrait({
  person,
  side,
  blinks = false,
}: PortraitProps) {
  const paperId = useSafeId()
  const sheet = pickSheet(side, person.hair == 'knot')
  const paper = GROUNDS[person.ground] ?? { light: '#f5f4f2', base: '#dddbd7' }
  const part = { person, detail: sheet.detail, boldness: sheet.boldness }

  return (
    <View style={[looks.circle, { width: side, height: side }]}>
      <Svg height="100%" viewBox={sheet.viewBox} width="100%">
        <Defs>
          <LinearGradient id={paperId} x1="0" x2="1" y1="0" y2="1">
            <Stop offset="0" stopColor={paper.light} />
            <Stop offset="1" stopColor={paper.base} />
          </LinearGradient>
        </Defs>
        <Rect
          fill={`url(#${paperId})`}
          height={220}
          width={220}
          x={-10}
          y={-10}
        />
        <BehindHead {...part} />
        <Body {...part} />
        <Head {...part} />
        <Beard {...part} />
        <Mouth {...part} />
        <Features {...part} />
        {blinks == false && <Eyes {...part} />}
        <OverHead {...part} />
      </Svg>
      {blinks && <BlinkingEyes part={part} sheet={sheet} />}
    </View>
  )
})

interface BlinkingEyesProps {
  part: PartProps
  sheet: Sheet
}

function BlinkingEyes({ part, sheet }: BlinkingEyesProps) {
  const openness = useBlinking()
  const blinkLooks = readBlinkLooks(openness)
  const eyeLinePercent = (sheet.eyeLine / 96) * 100

  return (
    <>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: blinkLooks.eyesOpacity,
            transformOrigin: `50% ${eyeLinePercent}%`,
            transform: [{ scaleY: blinkLooks.eyesHeight }],
          },
        ]}
      >
        <Svg height="100%" viewBox={sheet.viewBox} width="100%">
          <Eyes {...part} />
        </Svg>
      </Animated.View>
      <Animated.View
        style={[StyleSheet.absoluteFill, { opacity: blinkLooks.lidsOpacity }]}
      >
        <Svg height="100%" viewBox={sheet.viewBox} width="100%">
          <ClosedLids {...part} />
        </Svg>
      </Animated.View>
    </>
  )
}

// Closer to the face and with a bolder pen when the picture is small.
function pickSheet(side: number, hasKnot: boolean): Sheet {
  // A knot on top of the head needs a little more air.
  if (side < 32 && hasKnot) {
    return {
      viewBox: '30 0 150 150',
      detail: 1,
      boldness: 2.1,
      eyeLine: 60,
    }
  }

  if (side < 32) {
    return {
      viewBox: '31 10 143 143',
      detail: 1,
      boldness: 2.1,
      eyeLine: 57,
    }
  }

  if (side < 64 && hasKnot) {
    return {
      viewBox: '22 -1 166 166',
      detail: 2,
      boldness: 1.45,
      eyeLine: 55,
    }
  }

  if (side < 64) {
    return {
      viewBox: '22 4 160 160',
      detail: 2,
      boldness: 1.45,
      eyeLine: 54,
    }
  }

  if (side < 120) {
    return {
      viewBox: '8 0 188 188',
      detail: 3,
      boldness: 1,
      eyeLine: 47,
    }
  }

  return {
    viewBox: '12 -2 184 184',
    detail: 3,
    boldness: 0.84,
    eyeLine: 50,
  }
}

const looks = StyleSheet.create({
  circle: {
    overflow: 'hidden',
    borderRadius: 999,
  },
})
