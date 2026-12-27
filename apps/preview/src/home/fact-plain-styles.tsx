import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { readSoftShare } from 'base-native/illustration-motion'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/home.json'
import { docsColors, pickCodeFont } from '@/docs/docs-colors'

import { FactPlate } from './fact-plate'
import { type FactScene, type FactSceneProps, useBeat } from './fact-story'

const SECONDS = 7

const FIRST_RADIUS = 16
const SHARPEST_RADIUS = 2
const ROUNDEST_RADIUS = 32

const FIRST_PADDING = 36
const WIDEST_PADDING = 72

// It is wide before it gets round, so the circle never covers the words.
const GETS_SHARP = { start: 0.3, end: 1 }
const GETS_WIDE = { start: 1.4, end: 2.4 }
const GETS_ROUND = { start: 2.8, end: 3.9 }
const GETS_NORMAL = { start: 4.7, end: 5.5 }
const GETS_NARROW = { start: 5.7, end: 6.6 }

// The two numbers in the style are the two numbers the button is drawn with.
function PlainStylesPicture({ story }: FactSceneProps) {
  const looks = useLooks(describeLooks)
  const borderRadius = useBeat(story, readRadius)
  const paddingHorizontal = useBeat(story, readPadding)
  const changedLine = useBeat(story, readChangedLine)
  const buttonStyle = { borderRadius, paddingHorizontal }

  return (
    <>
      <View style={looks.stage}>
        <View>
          <View style={[looks.button, buttonStyle]}>
            <Text style={looks.buttonLabel}>{copy.book}</Text>
            <View style={[looks.paddingStart, { width: paddingHorizontal }]} />
            <View style={[looks.paddingEnd, { width: paddingHorizontal }]} />
            <Text style={[looks.paddingSize, { width: paddingHorizontal }]}>
              {paddingHorizontal}
            </Text>
          </View>
          <CornerCircle radius={borderRadius} />
        </View>
      </View>

      <FactPlate style={looks.code}>
        <Text style={looks.codeLine}>{'button: {'}</Text>
        <StyleLine
          amount={borderRadius}
          isChanging={changedLine == 'radius'}
          name="borderRadius"
        />
        <StyleLine
          amount={paddingHorizontal}
          isChanging={changedLine == 'padding'}
          name="paddingHorizontal"
        />
        <Text style={looks.codeLine}>{'},'}</Text>
      </FactPlate>
    </>
  )
}

interface StyleLineProps {
  name: string
  amount: number
  isChanging: boolean
}

function StyleLine({ name, amount, isChanging }: StyleLineProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.styleLine, isChanging && looks.changingLine]}>
      <Text style={looks.codeLine}>
        {`  ${name}: `}
        <Text style={looks.amount}>{amount}</Text>,
      </Text>
    </View>
  )
}

// The circle that the rounded corner is a part of.
function CornerCircle({ radius }: { radius: number }) {
  const looks = useLooks(describeLooks)
  const side = radius * 2
  const circleLook = { width: side, height: side, borderRadius: radius }

  return (
    <>
      <View style={[looks.circle, circleLook]} />
      <View style={[looks.radiusLine, { top: radius, width: radius }]} />
      <Text style={looks.radiusSize}>{radius}</Text>
    </>
  )
}

function readRadius(seconds: number): number {
  const radius =
    FIRST_RADIUS +
    (SHARPEST_RADIUS - FIRST_RADIUS) * readSoftShare(seconds, GETS_SHARP) +
    (ROUNDEST_RADIUS - SHARPEST_RADIUS) * readSoftShare(seconds, GETS_ROUND) +
    (FIRST_RADIUS - ROUNDEST_RADIUS) * readSoftShare(seconds, GETS_NORMAL)

  return Math.round(radius)
}

function readPadding(seconds: number): number {
  const wideShare =
    readSoftShare(seconds, GETS_WIDE) - readSoftShare(seconds, GETS_NARROW)

  return Math.round(
    FIRST_PADDING + (WIDEST_PADDING - FIRST_PADDING) * wideShare,
  )
}

function readChangedLine(seconds: number): 'none' | 'radius' | 'padding' {
  if (seconds < GETS_SHARP.start || seconds > GETS_NARROW.end) {
    return 'none'
  }

  const isWidthChanging =
    (seconds > GETS_WIDE.start && seconds < GETS_WIDE.end) ||
    seconds > GETS_NARROW.start

  if (isWidthChanging) {
    return 'padding'
  }

  return 'radius'
}

const BUTTON_HEIGHT = 64

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    stage: {
      position: 'absolute',
      top: 28,
      right: 0,
      left: 0,
      alignItems: 'center',
    },
    button: {
      height: BUTTON_HEIGHT,
      justifyContent: 'center',
      overflow: 'hidden',
      backgroundColor: design.primary,
    },
    buttonLabel: {
      color: design.primaryForeground,
      fontSize: 18,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    paddingStart: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      backgroundColor: design.primaryForeground,
      opacity: 0.12,
    },
    paddingEnd: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      backgroundColor: design.primaryForeground,
      opacity: 0.12,
    },
    paddingSize: {
      position: 'absolute',
      right: 0,
      color: design.primaryForeground,
      fontFamily: pickCodeFont(),
      fontSize: 12,
      textAlign: 'center',
    },
    circle: {
      position: 'absolute',
      top: 0,
      left: 0,
      borderWidth: 1,
      borderColor: design.primaryForeground,
      opacity: 0.8,
    },
    radiusLine: {
      position: 'absolute',
      left: 0,
      height: 1,
      backgroundColor: design.primaryForeground,
      transform: [{ rotate: '45deg' }],
      transformOrigin: '100% 50%',
    },
    radiusSize: {
      position: 'absolute',
      top: -13,
      left: -21,
      width: 20,
      color: design.foreground,
      fontFamily: pickCodeFont(),
      fontSize: 11,
      textAlign: 'right',
    },
    code: {
      top: 122,
      left: 44,
      width: 248,
      paddingHorizontal: 8,
      paddingVertical: 10,
    },
    styleLine: {
      borderRadius: 7,
    },
    changingLine: {
      backgroundColor: docsColors.fill,
    },
    codeLine: {
      paddingHorizontal: 8,
      color: design.mutedForeground,
      fontFamily: pickCodeFont(),
      fontSize: 13,
      lineHeight: 23,
    },
    amount: {
      color: docsColors.codeText,
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)

export const plainStylesScene: FactScene = {
  seconds: SECONDS,
  Picture: PlainStylesPicture,
}
