import { type AppDesign, createDesign } from 'base-native/design'
import { DesignProvider } from 'base-native/design-provider'
import { readSoftShare } from 'base-native/illustration-motion'
import { useMemo } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'

import { docsColors, pickCodeFont, readDeviceColor } from '@/docs/docs-colors'

import { SHEET_HEIGHT, SHEET_WIDTH } from './fact-frame'
import { FactStayPage } from './fact-stay-page'
import {
  type FactScene,
  type FactSceneProps,
  useBeat,
  useMotion,
} from './fact-story'

const SECONDS = 7.6

const TURNS_LIGHT = { start: 0.3, end: 1.7 }
const TURNS_DARK = { start: 2.7, end: 4.7 }
const COMES_BACK = { start: 5.7, end: 7.1 }

const SECOND_BRAND_AT = 2.1
const THIRD_BRAND_AT = 5.1
const OWN_BRAND_AT = 7.1

const FERN = '#1c7a4d'
const CLAY = '#c2410c'
const VIOLET = '#6a45e0'

// The picture reaches both sides of the widest frame.
const PICTURE_WIDTH = 500
const FAR_AWAY = 300

// Each mode is a large tilted window on the same page.
const MIDDLE = SHEET_WIDTH / 2
const WINDOW_SIDE = 700
const WINDOW_TOP = (SHEET_HEIGHT - WINDOW_SIDE) / 2
const TILT = 14
const GLOW_WIDTH = 56

// One page seen in both modes at once. The edge between them travels, and one
// brand color changes both sides.
function LightAndDarkPicture({ story, choices }: FactSceneProps) {
  const step = useBeat(story, readBrandStep)
  const brand = pickBrand(choices.brand, step)
  const edge = useMotion(story, readEdge)
  const { corners } = choices

  const bothModes = useMemo(
    function createBothModes() {
      return createDesign({ brand, corners })
    },
    [brand, corners],
  )

  return (
    <>
      <ModeWindow colorMode="light" edge={edge} design={bothModes} />
      <ModeWindow colorMode="dark" edge={edge} design={bothModes} />

      <Animated.View style={[looks.edge, tiltWithEdge(edge)]}>
        <EdgeLight />
      </Animated.View>

      <View style={looks.brandPlace}>
        <View style={looks.brand}>
          <View style={[looks.brandDot, { backgroundColor: brand }]} />
          <Text style={looks.brandCode}>{`brand: '${brand}'`}</Text>
        </View>
      </View>
    </>
  )
}

type EdgePlace = ReturnType<typeof useMotion>

interface ModeWindowProps {
  colorMode: 'light' | 'dark'
  design: AppDesign
  edge: EdgePlace
}

// Light lies before the edge and dark after it. The window moves with the edge
// while the page behind it stays where it is.
function ModeWindow({ colorMode, design, edge }: ModeWindowProps) {
  const side = sides[colorMode]

  const steadyLook = {
    transform: [
      { rotate: `${-TILT}deg` },
      { translateX: Animated.multiply(edge, -1) },
    ],
  }

  return (
    <Animated.View style={[looks.window, side.window, tiltWithEdge(edge)]}>
      <Animated.View style={[looks.steady, side.steady, steadyLook]}>
        <View style={[looks.picture, side.picture]}>
          <DesignProvider colorMode={colorMode} design={design}>
            <FactStayPage />
          </DesignProvider>
        </View>
      </Animated.View>
    </Animated.View>
  )
}

function tiltWithEdge(edge: EdgePlace) {
  return { transform: [{ translateX: edge }, { rotate: `${TILT}deg` }] }
}

// The light side ends in a bright edge and shines a little into the dark one.
function EdgeLight() {
  return (
    <Svg height="100%" width="100%">
      <Defs>
        <LinearGradient id="front-fact-edge" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0.48" stopColor="#ffffff" stopOpacity={0} />
          <Stop offset="0.49" stopColor="#ffffff" stopOpacity={1} />
          <Stop offset="0.51" stopColor="#ffffff" stopOpacity={1} />
          <Stop offset="0.52" stopColor="#ffffff" stopOpacity={0.24} />
          <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect fill="url(#front-fact-edge)" height="100%" width="100%" />
    </Svg>
  )
}

function readEdge(seconds: number): number {
  const share =
    readSoftShare(seconds, TURNS_LIGHT) -
    2 * readSoftShare(seconds, TURNS_DARK) +
    readSoftShare(seconds, COMES_BACK)

  return share * FAR_AWAY
}

function readBrandStep(seconds: number): number {
  if (seconds >= OWN_BRAND_AT || seconds < SECOND_BRAND_AT) {
    return 0
  }

  if (seconds < THIRD_BRAND_AT) {
    return 1
  }

  return 2
}

function pickBrand(ownBrand: string, step: number): string {
  const otherBrands = [CLAY, FERN, VIOLET].filter(function isAnother(brand) {
    return brand != ownBrand
  })

  return [ownBrand, ...otherBrands][step] ?? ownBrand
}

const looks = StyleSheet.create({
  window: {
    position: 'absolute',
    top: WINDOW_TOP,
    width: WINDOW_SIDE,
    height: WINDOW_SIDE,
    overflow: 'hidden',
  },
  steady: {
    width: WINDOW_SIDE,
    height: WINDOW_SIDE,
  },
  picture: {
    position: 'absolute',
    top: -WINDOW_TOP,
    width: PICTURE_WIDTH,
    height: SHEET_HEIGHT,
  },
  lightWindow: {
    left: MIDDLE - WINDOW_SIDE,
    transformOrigin: '100% 50%',
  },
  darkWindow: {
    left: MIDDLE,
    transformOrigin: '0% 50%',
  },
  turnsAtEnd: {
    transformOrigin: '100% 50%',
  },
  turnsAtStart: {
    transformOrigin: '0% 50%',
  },
  lightPicture: {
    left: WINDOW_SIDE - PICTURE_WIDTH / 2,
  },
  darkPicture: {
    left: -PICTURE_WIDTH / 2,
  },
  edge: {
    position: 'absolute',
    top: WINDOW_TOP,
    left: (SHEET_WIDTH - GLOW_WIDTH) / 2,
    width: GLOW_WIDTH,
    height: WINDOW_SIDE,
  },
  brandPlace: {
    position: 'absolute',
    right: 0,
    bottom: 16,
    left: 0,
    alignItems: 'center',
  },
  brand: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingStart: 10,
    paddingEnd: 14,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    backgroundColor: readDeviceColor('plate'),
    boxShadow: docsColors.floatShadow,
  },
  brandDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  brandCode: {
    color: docsColors.codeText,
    fontFamily: pickCodeFont(),
    fontSize: 12.5,
  },
})

const sides = {
  light: {
    window: looks.lightWindow,
    steady: looks.turnsAtEnd,
    picture: looks.lightPicture,
  },
  dark: {
    window: looks.darkWindow,
    steady: looks.turnsAtStart,
    picture: looks.darkPicture,
  },
}

export const lightAndDarkScene: FactScene = {
  seconds: SECONDS,
  Picture: LightAndDarkPicture,
}
