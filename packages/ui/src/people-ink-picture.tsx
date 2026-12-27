import { Animated, StyleSheet } from 'react-native'
import Svg, { Defs, G, LinearGradient, Rect, Stop } from 'react-native-svg'

import { ClosedLids, Eyes } from './people-ink-eyes'
import { BehindHead, Glasses, OverHead } from './people-ink-head-top'
import { readBlinkLooks, useBlinking } from './people-ink-motion'
import {
  Beard,
  Body,
  Head,
  JawLines,
  Mouth,
  NoseAndBrows,
  type PartProps,
  useSafeId,
} from './people-ink-parts'
import type { Detail } from './people-ink-pen'
import type { InkPerson } from './people-ink-person'

// The square of the drawing that a picture shows.
interface PictureFrame {
  left: number
  top: number
  side: number
}

interface InkPictureProps {
  person: InkPerson
  detail: Detail
  boldness: number
  frame: PictureFrame
  blinks: boolean
}

const EYE_HEIGHT = 95

export function InkPicture({ blinks, frame, ...part }: InkPictureProps) {
  const paperId = useSafeId()
  const { person } = part
  const { paperTone } = person
  const leaningHead = leanHead(person)
  const turnedFace = turnFace(person)

  return (
    <>
      <Svg height="100%" viewBox={writeViewBox(frame)} width="100%">
        <Defs>
          <LinearGradient id={paperId} x1="0" x2="1" y1="0" y2="1">
            <Stop offset="0" stopColor={paperTone.light} />
            <Stop offset="1" stopColor={paperTone.base} />
          </LinearGradient>
        </Defs>
        <Rect
          fill={`url(#${paperId})`}
          height={220}
          width={220}
          x={-10}
          y={-10}
        />
        <G transform={leaningHead}>
          <BehindHead {...part} />
        </G>
        <Body {...part} />
        <G transform={leaningHead}>
          <Head {...part} />
          <Beard {...part} />
          <JawLines {...part} />
          <G transform={turnedFace}>
            <Mouth {...part} />
            <NoseAndBrows {...part} />
            {blinks == false && <Eyes {...part} />}
          </G>
          <OverHead {...part} />
          {blinks == false && (
            <G transform={turnedFace}>
              <Glasses {...part} />
            </G>
          )}
        </G>
      </Svg>
      {blinks && <BlinkingEyes frame={frame} part={part} />}
    </>
  )
}

// The head turns on the neck.
export function leanHead(person: InkPerson): string {
  return `rotate(${person.lean} 108 150)`
}

export function turnFace(person: InkPerson): string {
  return `translate(${person.turn} ${person.nod})`
}

function writeViewBox({ left, top, side }: PictureFrame): string {
  return `${left} ${top} ${side} ${side}`
}

interface BlinkingEyesProps {
  part: PartProps
  frame: PictureFrame
}

// Glasses lie over the eyes, so they come along in the last layer.
function BlinkingEyes({ part, frame }: BlinkingEyesProps) {
  const openness = useBlinking()
  const blinkLooks = readBlinkLooks(openness)
  const viewBox = writeViewBox(frame)
  const leaningHead = leanHead(part.person)
  const turnedFace = turnFace(part.person)
  const eyeLinePercent = ((EYE_HEIGHT - frame.top) / frame.side) * 100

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
        <Svg height="100%" viewBox={viewBox} width="100%">
          <G transform={leaningHead}>
            <G transform={turnedFace}>
              <Eyes {...part} />
            </G>
          </G>
        </Svg>
      </Animated.View>
      <Animated.View
        style={[StyleSheet.absoluteFill, { opacity: blinkLooks.lidsOpacity }]}
      >
        <Svg height="100%" viewBox={viewBox} width="100%">
          <G transform={leaningHead}>
            <G transform={turnedFace}>
              <ClosedLids {...part} />
            </G>
          </G>
        </Svg>
      </Animated.View>
      {part.person.glasses != 'none' && (
        <Svg
          height="100%"
          style={StyleSheet.absoluteFill}
          viewBox={viewBox}
          width="100%"
        >
          <G transform={leaningHead}>
            <G transform={turnedFace}>
              <Glasses {...part} />
            </G>
          </G>
        </Svg>
      )}
    </>
  )
}
