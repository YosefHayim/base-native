import { type ComponentProps, type ReactNode, useState } from 'react'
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

import { DAYLIGHT, EYE_WHITE, MOUTH_COLORS } from './people-ink-colors'
import { ClosedLids, EyeWhites, Irises, Lids } from './people-ink-eyes'
import { readHead } from './people-ink-face'
import { BehindHead, Glasses, OverHead } from './people-ink-head-top'
import { readBlinkLooks, useLife } from './people-ink-motion'
import {
  Beard,
  Body,
  Head,
  JawLines,
  LIP_LIGHT,
  Mouth,
  NoseAndBrows,
  type PartProps,
  USUAL_BUILD,
  useSafeId,
} from './people-ink-parts'
import { drawPenLines, drawShape, type PenLine } from './people-ink-pen'
import { type InkPerson, readInkPerson } from './people-ink-person'
import { turnFace } from './people-ink-picture'
import type { CallFrame, PersonOnCallProps } from './people-look'

// The part of the drawing that fills the picture.
interface SheetFrame {
  left: number
  top: number
  width: number
  height: number
  boldness: number
}

const FRAMES: Record<CallFrame, SheetFrame> = {
  screen: { left: 27, top: -118, width: 182, height: 400, boldness: 0.72 },
  tile: { left: 25, top: -17, width: 158, height: 222, boldness: 1.15 },
}

const NECK_PLACE = { across: 108, down: 150 }
const EYE_PLACE = { across: 95, down: 95 }
const MOUTH_PLACE = { across: 92.6, down: 126.4 }

// The same drawing as the portrait, on sheets that move a little against each
// other.
export function InkPersonOnCall({
  person: described,
  isTalking,
  frame: frameName,
}: PersonOnCallProps) {
  const person = readInkPerson(described)
  const frame = FRAMES[frameName]
  const life = useLife(isTalking)
  const [room, setRoom] = useState({ width: 0, height: 0 })
  const part: PartProps = { person, detail: 3, boldness: frame.boldness }

  // One unit of the drawing in points. It covers the room, as a camera does.
  const unit = Math.max(room.width / frame.width, room.height / frame.height)
  const sideRoom = (room.width - frame.width * unit) / 2
  const topRoom = (room.height - frame.height * unit) / 2

  function measureRoom({ nativeEvent }: LayoutChangeEvent) {
    const { width, height } = nativeEvent.layout

    setRoom({ width, height })
  }

  function placeOrigin(place: { across: number; down: number }): string {
    const across = sideRoom + (place.across - frame.left) * unit
    const down = topRoom + (place.down - frame.top) * unit

    return `${across}px ${down}px`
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
    outputRange: [`${person.lean - 1.6}deg`, `${person.lean + 1.6}deg`],
  })

  const jawDrop = life.voice.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 5.4 * unit],
  })

  const blinkLooks = readBlinkLooks(life.openness)
  const headLook = {
    transformOrigin: placeOrigin(NECK_PLACE),
    transform: [
      { translateY: breathLift },
      { translateX: moveBetween(life.nod, 0.9) },
      { rotate: headTurn },
    ],
  }

  return (
    <View aria-hidden style={looks.whole} onLayout={measureRoom}>
      <Moving look={headLook}>
        <Sheet frame={frame}>
          <BehindHead {...part} />
        </Sheet>
      </Moving>

      <Moving look={{ transform: [{ translateY: breathLift }] }}>
        <Sheet frame={frame}>
          <Body {...part} />
          {person.headCovering != 'headscarf' && <DaylightOnShoulder />}
        </Sheet>
      </Moving>

      <Moving look={headLook}>
        <Sheet frame={frame}>
          <Head {...part} />
          <DaylightOnFace person={person} />
          <Beard {...part} />
          <JawLines {...part} />
        </Sheet>

        <Moving
          look={{
            transform: [
              { translateX: person.turn * unit },
              { translateY: person.nod * unit },
            ],
          }}
        >
          {isTalking == false && (
            <Sheet frame={frame}>
              <Mouth {...part} />
            </Sheet>
          )}

          {isTalking && (
            <>
              <Moving
                look={{
                  transformOrigin: placeOrigin(MOUTH_PLACE),
                  transform: [{ scaleY: life.voice }],
                }}
              >
                <Sheet frame={frame}>
                  <Path d={OPEN_MOUTH} fill={MOUTH_COLORS.inside} />
                  <Path d={TONGUE} fill={MOUTH_COLORS.tongue} />
                  <Path d={TEETH} fill={EYE_WHITE} />
                </Sheet>
              </Moving>
              <Moving look={{ transform: [{ translateY: jawDrop }] }}>
                <Sheet frame={frame}>
                  <TalkingLowerLip {...part} />
                </Sheet>
              </Moving>
              <Sheet frame={frame}>
                <TalkingUpperLip {...part} />
              </Sheet>
            </>
          )}

          <Sheet frame={frame}>
            <NoseAndBrows {...part} />
          </Sheet>

          <Moving
            look={{
              transformOrigin: placeOrigin(EYE_PLACE),
              opacity: blinkLooks.eyesOpacity,
              transform: [{ scaleY: blinkLooks.eyesHeight }],
            }}
          >
            <Sheet frame={frame}>
              <EyeWhites {...part} />
            </Sheet>
            <Moving
              look={{
                transform: [{ translateX: moveBetween(life.gaze, 2.6) }],
              }}
            >
              <Sheet frame={frame}>
                <Irises {...part} />
              </Sheet>
            </Moving>
            <Sheet frame={frame}>
              <Lids {...part} />
            </Sheet>
          </Moving>

          <Moving look={{ opacity: blinkLooks.lidsOpacity }}>
            <Sheet frame={frame}>
              <ClosedLids {...part} />
            </Sheet>
          </Moving>
        </Moving>

        <Sheet frame={frame}>
          <OverHead {...part} />
          <G transform={turnFace(person)}>
            <Glasses {...part} />
          </G>
        </Sheet>
      </Moving>
    </View>
  )
}

interface MovingProps {
  look: ComponentProps<typeof Animated.View>['style']
  children: ReactNode
}

function Moving({ look, children }: MovingProps) {
  return <Animated.View style={[looks.whole, look]}>{children}</Animated.View>
}

interface SheetProps {
  frame: SheetFrame
  children: ReactNode
}

function Sheet({ frame, children }: SheetProps) {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={looks.whole}
      viewBox={`${frame.left} ${frame.top} ${frame.width} ${frame.height}`}
      width="100%"
    >
      {children}
    </Svg>
  )
}

function TalkingUpperLip({ person, detail, boldness }: PartProps) {
  const { skinTone } = person

  return (
    <>
      <Path d={UPPER_LIP} fill={skinTone.base} />
      <Path
        d={UPPER_LIP}
        fill={skinTone.lips}
        fillOpacity={readLipStrength(person)}
      />
      <Path
        d={drawPenLines(UPPER_LIP_LINES, detail, boldness)}
        fill={skinTone.ink}
      />
    </>
  )
}

function TalkingLowerLip({ person, detail, boldness }: PartProps) {
  const { skinTone } = person

  return (
    <>
      <Path d={LOWER_LIP} fill={skinTone.base} />
      <Path
        d={LOWER_LIP}
        fill={skinTone.lips}
        fillOpacity={readLipStrength(person) * 0.72}
      />
      <Path d={LIP_LIGHT} fill={skinTone.light} fillOpacity={0.55} />
      <Path
        d={drawPenLines(LOWER_LIP_LINES, detail, boldness)}
        fill={skinTone.ink}
      />
    </>
  )
}

function readLipStrength(person: InkPerson): number {
  if (person.hasMakeup) {
    return 0.86
  }

  return 0.52
}

interface DaylightOnFaceProps {
  person: InkPerson
}

// On a large picture the window shows on the side of the face next to it.
function DaylightOnFace({ person }: DaylightOnFaceProps) {
  const daylightId = useSafeId()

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
          <Stop offset="0" stopColor={DAYLIGHT} stopOpacity={0.42} />
          <Stop offset="1" stopColor={DAYLIGHT} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Path
        d={drawShape(readHead(person.faceShape))}
        fill={`url(#${daylightId})`}
      />
    </>
  )
}

function DaylightOnShoulder() {
  const daylightId = useSafeId()

  return (
    <>
      <Defs>
        <LinearGradient id={daylightId} x1="0" x2="1" y1="0" y2="0.2">
          <Stop offset="0" stopColor={DAYLIGHT} stopOpacity={0.34} />
          <Stop offset="1" stopColor={DAYLIGHT} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path
        d={LIT_SHOULDER}
        fill={`url(#${daylightId})`}
        transform={USUAL_BUILD}
      />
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
  whole: {
    ...StyleSheet.absoluteFill,
  },
})
