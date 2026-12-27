import { type ReactNode, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import Svg, {
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg'

import { readHead } from './face-shapes'
import { EYE_WHITE, SKIN_TONES } from './palettes'
import { drawPenLines, drawShape, type PenLine } from './pen'
import type { Person } from './people'
import {
  Beard,
  BehindHead,
  Body,
  ClosedLids,
  EyeWhites,
  Features,
  Head,
  Irises,
  LIP_LIGHT,
  Lids,
  Mouth,
  OverHead,
  type PartProps,
  useSafeId,
} from './portrait-parts'
import { readBlinkLooks, useLife } from './use-life'

interface LivingPersonProps {
  person: Person
  // The size of the picture they sit in, and where in it they sit.
  pictureWidth: number
  pictureHeight: number
  left: number
  top: number
  scale: number
  boldness: number
  isTalking: boolean
  // The room behind them.
  children: ReactNode
}

// Where the head turns, the eyes close and the lips meet, on the drawing.
const NECK_PLACE = { across: 110, down: 150 }
const EYE_PLACE = { across: 95, down: 95 }
const MOUTH_PLACE = { across: 92.6, down: 126.4 }

export function LivingPerson({
  person,
  pictureWidth,
  pictureHeight,
  left,
  top,
  scale,
  boldness,
  isTalking,
  children,
}: LivingPersonProps) {
  const life = useLife(isTalking)
  const [shownWidth, setShownWidth] = useState(pictureWidth)
  const part: PartProps = { person, detail: 3, boldness }
  const skin = SKIN_TONES[person.skin]

  // One unit of the drawing, in points on this screen.
  const unit = (shownWidth / pictureWidth) * scale

  function measure(event: LayoutChangeEvent) {
    setShownWidth(event.nativeEvent.layout.width)
  }

  function readOrigin(place: { across: number; down: number }): string {
    const across = ((left + place.across * scale) / pictureWidth) * 100
    const down = ((top + place.down * scale) / pictureHeight) * 100

    return `${across}% ${down}%`
  }

  function moveBetween(value: Animated.Value, farthest: number) {
    return value.interpolate({
      inputRange: [-1, 1],
      outputRange: [-farthest * unit, farthest * unit],
    })
  }

  const breathLift = life.breath.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -1.3 * unit],
  })

  const headTurn = life.lean.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-1.7deg', '1.5deg'],
  })

  const jawDrop = life.voice.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 5.4 * unit],
  })

  const blinkLooks = readBlinkLooks(life.openness)

  const sheet: SheetFrame = {
    viewBox: `0 0 ${pictureWidth} ${pictureHeight}`,
    place: `translate(${left} ${top}) scale(${scale})`,
  }

  return (
    <View style={looks.frame}>
      <View
        style={[looks.stage, { aspectRatio: pictureWidth / pictureHeight }]}
        onLayout={measure}
      >
        {children}

        <Animated.View
          style={[looks.layer, { transform: [{ translateY: breathLift }] }]}
        >
          <Sheet {...sheet}>
            <Body {...part} />
            <WindowOnShoulder />
          </Sheet>
        </Animated.View>

        <Animated.View
          style={[
            looks.layer,
            {
              transformOrigin: readOrigin(NECK_PLACE),
              transform: [
                { translateY: breathLift },
                { translateX: moveBetween(life.nod, 0.9) },
                { rotate: headTurn },
              ],
            },
          ]}
        >
          <Sheet {...sheet}>
            <BehindHead {...part} />
            <Head {...part} />
            <WindowOnFace person={person} />
            <Beard {...part} />
            {isTalking == false && <Mouth {...part} />}
          </Sheet>

          {isTalking && (
            <>
              <Animated.View
                style={[
                  looks.layer,
                  {
                    transformOrigin: readOrigin(MOUTH_PLACE),
                    transform: [{ scaleY: life.voice }],
                  },
                ]}
              >
                <Sheet {...sheet}>
                  <Path d={OPEN_MOUTH} fill="#54221f" />
                  <Path d={TONGUE} fill="#b0605a" />
                  <Path d={TEETH} fill={EYE_WHITE} />
                </Sheet>
              </Animated.View>
              <Animated.View
                style={[looks.layer, { transform: [{ translateY: jawDrop }] }]}
              >
                <Sheet {...sheet}>
                  <Path d={LOWER_LIP} fill={skin.base} />
                  <Path d={LOWER_LIP} fill={skin.lips} fillOpacity={0.62} />
                  <Path d={LIP_LIGHT} fill={skin.light} fillOpacity={0.55} />
                  <Path
                    d={drawPenLines(LOWER_LIP_LINES, 3, boldness)}
                    fill={skin.ink}
                  />
                </Sheet>
              </Animated.View>
              <Sheet {...sheet}>
                <Path d={UPPER_LIP} fill={skin.base} />
                <Path d={UPPER_LIP} fill={skin.lips} fillOpacity={0.84} />
                <Path
                  d={drawPenLines(UPPER_LIP_LINES, 3, boldness)}
                  fill={skin.ink}
                />
              </Sheet>
            </>
          )}

          <Sheet {...sheet}>
            <Features {...part} />
          </Sheet>

          <Animated.View
            style={[
              looks.layer,
              {
                transformOrigin: readOrigin(EYE_PLACE),
                opacity: blinkLooks.eyesOpacity,
                transform: [{ scaleY: blinkLooks.eyesHeight }],
              },
            ]}
          >
            <Sheet {...sheet}>
              <EyeWhites />
            </Sheet>
            <Animated.View
              style={[
                looks.layer,
                { transform: [{ translateX: moveBetween(life.gaze, 2.6) }] },
              ]}
            >
              <Sheet {...sheet}>
                <Irises {...part} />
              </Sheet>
            </Animated.View>
            <Sheet {...sheet}>
              <Lids {...part} />
            </Sheet>
          </Animated.View>

          <Animated.View
            style={[looks.layer, { opacity: blinkLooks.lidsOpacity }]}
          >
            <Sheet {...sheet}>
              <ClosedLids {...part} />
            </Sheet>
          </Animated.View>

          <Sheet {...sheet}>
            <OverHead {...part} />
          </Sheet>
        </Animated.View>
      </View>
    </View>
  )
}

interface SheetFrame {
  viewBox: string
  place: string
}

interface SheetProps extends SheetFrame {
  children: ReactNode
}

function Sheet({ viewBox, place, children }: SheetProps) {
  return (
    <View style={looks.layer}>
      <Svg height="100%" viewBox={viewBox} width="100%">
        <G transform={place}>{children}</G>
      </Svg>
    </View>
  )
}

// The daylight of the room on the side of the face that looks at the window,
// and a warm glow from the lamp on the other side.
function WindowOnFace({ person }: { person: Person }) {
  const daylightId = useSafeId()
  const lampId = useSafeId()
  const face = drawShape(readHead(person.jaw))

  return (
    <>
      <Defs>
        <RadialGradient
          cx="0.12"
          cy="0.42"
          fx="0.12"
          fy="0.42"
          id={daylightId}
          r="0.62"
        >
          <Stop offset="0" stopColor="#fffaf0" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#fffaf0" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={lampId} x1="1" x2="0.7" y1="0.6" y2="0.6">
          <Stop offset="0" stopColor="#ff9d57" stopOpacity={0.34} />
          <Stop offset="1" stopColor="#ff9d57" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path d={face} fill={`url(#${daylightId})`} />
      <Path d={face} fill={`url(#${lampId})`} />
    </>
  )
}

function WindowOnShoulder() {
  const daylightId = useSafeId()

  return (
    <>
      <Defs>
        <LinearGradient id={daylightId} x1="0" x2="1" y1="0" y2="0.2">
          <Stop offset="0" stopColor="#fff6e6" stopOpacity={0.4} />
          <Stop offset="1" stopColor="#fff6e6" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path d={LIT_SHOULDER} fill={`url(#${daylightId})`} />
    </>
  )
}

const LIT_SHOULDER = drawShape([
  [2, 340],
  [2, 340],
  [6, 270],
  [13, 216],
  [24, 190],
  [42, 177],
  [64, 171],
  [82, 163],
  [82, 163],
  [84, 200],
  [70, 260],
  [66, 340],
  [66, 340],
])

const UPPER_LIP = drawShape([
  [79.5, 124.9],
  [79.5, 124.9],
  [86.5, 123],
  [90.2, 122.2],
  [92.6, 122.9],
  [95.4, 122.2],
  [100, 123],
  [107, 124.5],
  [107, 124.5],
  [100, 126.4],
  [92.6, 127],
  [86, 126.6],
])

const UPPER_LIP_LINES: readonly PenLine[] = [
  {
    points: [
      [77.6, 123.4],
      [81.5, 125.6],
      [92.4, 127],
      [104.5, 125.4],
      [109, 122.8],
    ],
    thickness: 2.1,
    detail: 1,
    pressure: 0.56,
  },
]

const LOWER_LIP = drawShape([
  [82, 125.6],
  [82, 125.6],
  [87, 127],
  [92.6, 127.4],
  [99, 126.8],
  [104.6, 125.2],
  [104.6, 125.2],
  [100, 131],
  [92.8, 132.8],
  [86, 131.2],
])

const LOWER_LIP_LINES: readonly PenLine[] = [
  {
    points: [
      [86.5, 134.4],
      [92.6, 135.8],
      [99.5, 134.2],
    ],
    thickness: 1.4,
    detail: 1,
  },
]

const OPEN_MOUTH = drawShape([
  [80.8, 125.2],
  [80.8, 125.2],
  [92.6, 126.4],
  [105.8, 124.8],
  [105.8, 124.8],
  [101.6, 131.4],
  [92.8, 134.6],
  [84.6, 131.6],
])

const TEETH = drawShape([
  [83, 125.4],
  [83, 125.4],
  [92.6, 126.2],
  [103.6, 125],
  [103.6, 125],
  [100, 128.4],
  [92.6, 129.2],
  [86, 128.6],
])

const TONGUE = drawShape([
  [86.4, 132],
  [92.8, 130.8],
  [99.6, 131.8],
  [97, 133.6],
  [92.8, 134.4],
  [88.6, 133.6],
])

const looks = StyleSheet.create({
  // A small window shows the middle of the picture, where the face is.
  frame: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  stage: {
    width: '100%',
    flexShrink: 0,
    transform: [{ scale: 1.02 }],
  },
  layer: {
    ...StyleSheet.absoluteFill,
  },
})
