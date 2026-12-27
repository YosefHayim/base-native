import type { Design } from 'base-native/design'
import { prepareLooks, useDesign, useLooks } from 'base-native/design-provider'
import { Surface } from 'base-native/illustration-light'
import { type Motion, readSwing } from 'base-native/illustration-motion'
import type { ReactNode } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'

import copy from '@/copy/home.json'
import { readDeviceColor } from '@/docs/docs-colors'

import { SHEET_HEIGHT, SHEET_WIDTH } from './fact-frame'
import {
  type FactScene,
  type FactSceneProps,
  type FactStory,
  useTurn,
} from './fact-story'

const SECONDS = 5.2

// Both tags hang from one ring. This is how they lean when they are still.
const RING = { x: 168, y: 26 }
const PRICE_LEAN = 24
const LICENSE_LEAN = -19

const PRICE_OUTLINE =
  'M133 40h70a10 10 0 0 1 7 3l22 22a10 10 0 0 1 3 7v124a14 14 0 0 1-14 14H115a14 14 0 0 1-14-14V72a10 10 0 0 1 3-7l22-22a10 10 0 0 1 7-3Z'

const LICENSE_OUTLINE =
  'M144 40h48a9 9 0 0 1 6 3l17 17a9 9 0 0 1 3 6v88a13 13 0 0 1-13 13h-74a13 13 0 0 1-13-13V66a9 9 0 0 1 3-6l17-17a9 9 0 0 1 6-3Z'

// The price tag of something you sell, and the license on the same ring.
function LicensePicture({ story }: FactSceneProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <>
      <HangingTag readTurn={readPriceTurn} story={story}>
        <View style={[looks.shadow, looks.priceShadow]} />
        <TagDrawing
          color={design.qrPlate}
          holeColor={design.qrInk}
          outline={PRICE_OUTLINE}
        />
        <View style={looks.price}>
          <Text style={looks.amount}>{copy.licensePrice}</Text>
          <Text style={looks.product}>{copy.licenseProduct}</Text>
          <Text style={looks.studio}>{copy.licenseStudio}</Text>
        </View>
      </HangingTag>

      <HangingTag readTurn={readLicenseTurn} story={story}>
        <View style={[looks.shadow, looks.licenseShadow]} />
        <TagDrawing
          color={design.primary}
          holeColor={design.primaryForeground}
          outline={LICENSE_OUTLINE}
        />
        <View style={looks.license}>
          <Text style={looks.licenseName}>{copy.licenseName}</Text>
          <Text style={looks.licenseLine}>{copy.licenseLine}</Text>
        </View>
      </HangingTag>

      <Svg style={looks.sheet} viewBox={VIEW_BOX}>
        <Path
          d={`M${RING.x} -4V16`}
          stroke={design.mutedForeground}
          strokeWidth={1.5}
        />
        <Circle
          cx={RING.x}
          cy={36}
          fill="none"
          r={19}
          stroke={design.mutedForeground}
          strokeWidth={2}
        />
      </Svg>
    </>
  )
}

interface HangingTagProps {
  children: ReactNode
  story: FactStory
  readTurn: Motion
}

function HangingTag({ children, story, readTurn }: HangingTagProps) {
  const looks = useLooks(describeLooks)
  const turn = useTurn(story, readTurn)

  return (
    <Animated.View style={[looks.tag, { transform: [{ rotate: turn }] }]}>
      {children}
    </Animated.View>
  )
}

interface TagDrawingProps {
  outline: string
  color: string
  holeColor: string
}

function TagDrawing({ outline, color, holeColor }: TagDrawingProps) {
  const looks = useLooks(describeLooks)

  return (
    <Svg style={looks.sheet} viewBox={VIEW_BOX}>
      <Surface color={color} light={[0.14, 0, -0.08]} path={outline} />
      <Path
        d={outline}
        fill="none"
        stroke={readDeviceColor('plateLine')}
        strokeWidth={1}
      />
      <Circle cx={RING.x} cy={55} fill={holeColor} opacity={0.35} r={6.5} />
    </Svg>
  )
}

const VIEW_BOX = `0 0 ${SHEET_WIDTH} ${SHEET_HEIGHT}`

function readPriceTurn(seconds: number): number {
  const push = { start: 0.1, end: 4.8, size: 13, swings: 3 }

  return PRICE_LEAN + readSwing(seconds, push)
}

// The small tag is lighter, so it swings faster and further.
function readLicenseTurn(seconds: number): number {
  const push = { start: 0.2, end: 5, size: -20, swings: 4 }

  return LICENSE_LEAN + readSwing(seconds, push)
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    sheet: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: SHEET_WIDTH,
      height: SHEET_HEIGHT,
      overflow: 'visible',
    },
    tag: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: SHEET_WIDTH,
      height: SHEET_HEIGHT,
      transformOrigin: `${RING.x}px ${RING.y}px`,
    },
    // Lies under the straight part of a tag and only throws its shade.
    shadow: {
      position: 'absolute',
      borderRadius: 14,
      boxShadow: `0px 8px 22px -2px ${readDeviceColor('plateShade')}`,
    },
    priceShadow: {
      top: 74,
      left: 102,
      width: 132,
      height: 135,
    },
    licenseShadow: {
      top: 68,
      left: 119,
      width: 98,
      height: 98,
    },
    price: {
      position: 'absolute',
      top: 76,
      left: 114,
      width: 110,
      height: 122,
      justifyContent: 'flex-end',
    },
    amount: {
      color: design.qrInk,
      fontSize: 30,
      fontWeight: '600',
      letterSpacing: -1.2,
      lineHeight: 34,
    },
    product: {
      color: design.qrInk,
      fontSize: 12,
      fontWeight: '600',
    },
    studio: {
      color: design.qrInk,
      fontSize: 11,
      opacity: 0.6,
    },
    license: {
      position: 'absolute',
      top: 78,
      left: 128,
      width: 80,
      height: 78,
      justifyContent: 'flex-end',
    },
    licenseName: {
      color: design.primaryForeground,
      fontSize: 27,
      fontWeight: '700',
      letterSpacing: -0.8,
    },
    licenseLine: {
      color: design.primaryForeground,
      fontSize: 11,
      lineHeight: 14,
    },
  })

  return looks
}

prepareLooks(describeLooks)

export const licenseScene: FactScene = {
  seconds: SECONDS,
  Picture: LicensePicture,
}
