import { design } from 'base-native/design'
import { canUseNativeDriver } from 'base-native/native-driver'
import { useReducedMotion } from 'base-native/use-reduced-motion'
import { type ReactNode, useEffect, useState } from 'react'
import { Animated, Easing, StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

import copy from '@/copy/home.json'

import { type ColorStop, Glass, GroundShadow, Metal } from './device-light'

interface PhoneDeviceProps {
  // Seen from the front, without a visible side.
  isStraight: boolean
  // The app draws under the status bar and the home line too.
  isFull?: boolean
  // The time, the signs and the home line are white, for a dark picture.
  hasLightSigns?: boolean
  children: ReactNode
}

interface PhoneKey {
  name: string
  side: 'left' | 'right'
  top: number
  height: number
}

interface PhoneBodyProps {
  isStraight: boolean
  children: ReactNode
  // Which way it is turned: 1 shows its left side, -1 its right side.
  turnDirection: 1 | -1
  radius: number
  screenInset: number
  metal: PhoneMetal
  keys: readonly PhoneKey[]
}

interface PhoneMetal {
  light: string
  middle: string
  dark: string
}

export const PHONE_WIDTH = 282
export const PHONE_HEIGHT = 596

const TURN_DEGREES = 17
const TURN_MILLISECONDS = 700
const FAR_AWAY = 1900

// The metal side of a phone is the same outline again and again, each one a
// little further back.
const EDGE_LAYERS = [9, 8, 7, 6, 5, 4, 3, 2, 1]
const EDGE_STEP = 0.9

export function IphoneDevice({
  isStraight,
  isFull = false,
  hasLightSigns = false,
  children,
}: PhoneDeviceProps) {
  return (
    <PhoneBody
      isStraight={isStraight}
      keys={iphoneKeys}
      metal={iphoneMetal}
      radius={52}
      screenInset={10}
      turnDirection={1}
    >
      <View
        style={[
          looks.status,
          looks.iphoneStatus,
          isFull && looks.statusOverApp,
        ]}
      >
        <Text style={[looks.iphoneTime, hasLightSigns && looks.lightTime]}>
          {copy.deviceTime}
        </Text>
        <IphoneSigns color={pickSignColor(hasLightSigns)} />
      </View>
      <View style={looks.island}>
        <Camera side={11} />
      </View>

      {children}
      <View
        style={[
          looks.homeLine,
          isFull && looks.homeLineOverApp,
          hasLightSigns && looks.lightHomeLine,
        ]}
      />
    </PhoneBody>
  )
}

export function AndroidDevice({
  isStraight,
  isFull = false,
  hasLightSigns = false,
  children,
}: PhoneDeviceProps) {
  return (
    <PhoneBody
      isStraight={isStraight}
      keys={androidKeys}
      metal={androidMetal}
      radius={40}
      screenInset={8}
      turnDirection={-1}
    >
      <View
        style={[
          looks.status,
          looks.androidStatus,
          isFull && looks.statusOverApp,
        ]}
      >
        <Text style={[looks.androidTime, hasLightSigns && looks.lightTime]}>
          {copy.deviceTime}
        </Text>
        <AndroidSigns color={pickSignColor(hasLightSigns)} />
      </View>
      <View style={looks.lens}>
        <Camera side={12} />
      </View>

      {children}
      <View
        style={[
          looks.homeLine,
          looks.androidHomeLine,
          isFull && looks.homeLineOverApp,
          hasLightSigns && looks.lightHomeLine,
        ]}
      />
    </PhoneBody>
  )
}

function pickSignColor(hasLightSigns: boolean) {
  if (hasLightSigns) {
    return design.destructiveForeground
  }

  return design.foreground
}

function PhoneBody({
  isStraight,
  children,
  turnDirection,
  radius,
  screenInset,
  metal,
  keys,
}: PhoneBodyProps) {
  const [isUsed, setIsUsed] = useState(false)
  const facing = useFacing(isUsed, isStraight)

  const screenWidth = PHONE_WIDTH - screenInset * 2
  const screenHeight = PHONE_HEIGHT - screenInset * 2

  const turn = facing.interpolate({
    inputRange: [0, 1],
    outputRange: [`${TURN_DEGREES * turnDirection}deg`, '0deg'],
  })

  const lean = facing.interpolate({
    inputRange: [0, 1],
    outputRange: ['2deg', '0deg'],
  })

  const turnLook = {
    transform: [
      { perspective: FAR_AWAY },
      { rotateY: turn },
      { rotateX: lean },
    ],
  }

  const frameLook = {
    padding: screenInset,
    borderRadius: radius,
    boxShadow: writeRim(metal),
  }

  // One pixel over the screen and one over the frame.
  const screenEdgeLook = {
    top: screenInset - 1,
    bottom: screenInset - 1,
    left: screenInset - 1,
    right: screenInset - 1,
    borderRadius: radius - screenInset + 1,
  }

  function startUsing() {
    setIsUsed(true)
  }

  function stopUsing() {
    setIsUsed(false)
  }

  return (
    <View
      style={looks.phone}
      onBlur={stopUsing}
      onFocus={startUsing}
      onPointerEnter={startUsing}
      onPointerLeave={stopUsing}
    >
      <GroundShadow />

      <Animated.View style={[looks.phone, turnLook]}>
        {EDGE_LAYERS.map(function showLayer(layer) {
          const slide = facing.interpolate({
            inputRange: [0, 1],
            outputRange: [-layer * EDGE_STEP * turnDirection, 0],
          })

          return (
            <Animated.View
              key={layer}
              style={[looks.layer, { transform: [{ translateX: slide }] }]}
            >
              <Metal
                height={PHONE_HEIGHT}
                radius={radius}
                stops={shadeMetal(metal)}
                width={PHONE_WIDTH}
              />
            </Animated.View>
          )
        })}

        {keys.map(function showKey(key) {
          return <SideKey key={key.name} metal={metal} phoneKey={key} />
        })}

        <View style={[looks.frame, frameLook]}>
          <View style={[looks.screen, { borderRadius: radius - screenInset }]}>
            {children}
            <Glass height={screenHeight} width={screenWidth} />
          </View>
          <View style={[looks.screenEdge, screenEdgeLook]} />
        </View>
      </Animated.View>
    </View>
  )
}

// 0 is turned to the side, 1 looks straight at you.
function useFacing(isUsed: boolean, isStraight: boolean) {
  const isMotionReduced = useReducedMotion()
  const isFacing = isStraight || (isUsed && isMotionReduced == false)

  const [facing] = useState(function createFacing() {
    return new Animated.Value(Number(isFacing))
  })

  useEffect(
    function turnPhone() {
      Animated.timing(facing, {
        toValue: Number(isFacing),
        duration: TURN_MILLISECONDS,
        easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [facing, isFacing],
  )

  return facing
}

interface SideKeyProps {
  phoneKey: PhoneKey
  metal: PhoneMetal
}

function SideKey({ phoneKey, metal }: SideKeyProps) {
  const keyLook = {
    top: phoneKey.top,
    height: phoneKey.height,
    [phoneKey.side]: -3,
    borderColor: metal.dark,
    backgroundColor: metal.light,
  }

  return <View style={[looks.key, keyLook]} />
}

// Dark glass with a small blue reflection.
function Camera({ side }: { side: number }) {
  return (
    <Svg aria-hidden height={side} viewBox="0 0 12 12" width={side}>
      <Circle cx="6" cy="6" fill={LENS_GLASS} r="6" />
      <Circle cx="6" cy="6" fill={LENS_BLUE} r="3.2" />
      <Circle cx="4.500" cy="4" fill={LENS_SPARK} r="1.200" />
    </Svg>
  )
}

interface PhoneSignsProps {
  color: string
}

// Signal, Wi-Fi and battery as iOS draws them.
function IphoneSigns({ color }: PhoneSignsProps) {
  return (
    <Svg aria-hidden height={10} viewBox="0 0 66 12" width={56}>
      <G fill={color}>
        <Rect height="4" rx="1" width="3" x="0" y="8" />
        <Rect height="6" rx="1" width="3" x="4.6" y="6" />
        <Rect height="8.5" rx="1" width="3" x="9.2" y="3.5" />
        <Rect height="11" rx="1" width="3" x="13.8" y="1" />
        <Path d="M29.5 2.6c2.2 0 4.2.9 5.700 2.300l1.100-1.200A9.900 9.900 0 0 0 29.500 1a9.900 9.900 0 0 0-6.800 2.700l1.100 1.200a8.300 8.300 0 0 1 5.700-2.300Z" />
        <Path d="M29.500 6.300c1.200 0 2.300.5 3.100 1.200l1.100-1.200a6.200 6.200 0 0 0-8.400 0l1.100 1.200a4.600 4.600 0 0 1 3.100-1.200Z" />
        <Path d="M29.500 9.100c-.6 0-1.100.2-1.500.6l1.500 1.800 1.500-1.800c-.4-.4-.9-.6-1.500-.6Z" />
        <Rect height="7" rx="1.8" width="16" x="43.5" y="2.5" />
        <Rect height="4" opacity="0.45" rx="0.8" width="1.5" x="63" y="4" />
      </G>
      <Rect
        fill="none"
        height="10.5"
        opacity="0.45"
        rx="3.2"
        stroke={color}
        width="20"
        x="41.5"
        y="0.75"
      />
    </Svg>
  )
}

// Wi-Fi, signal and battery as Android draws them.
function AndroidSigns({ color }: PhoneSignsProps) {
  return (
    <Svg aria-hidden height={13} viewBox="0 0 50 13" width={50}>
      <G fill={color}>
        <Path d="M8 12 0 3.200a12.500 12.500 0 0 1 16 0Z" />
        <Path d="M33 1v11H21Z" />
        <Path d="M41 2.500h1.500V1h3v1.500H47a1 1 0 0 1 1 1V11a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V3.500a1 1 0 0 1 1-1Z" />
      </G>
    </Svg>
  )
}

const iphoneMetal = { light: '#d9d5ce', middle: '#9c978f', dark: '#57534d' }
const androidMetal = { light: '#8d9299', middle: '#4b4f56', dark: '#212429' }

const iphoneKeys: PhoneKey[] = [
  { name: 'action', side: 'left', top: 116, height: 26 },
  { name: 'volume up', side: 'left', top: 164, height: 48 },
  { name: 'volume down', side: 'left', top: 224, height: 48 },
  { name: 'side', side: 'right', top: 184, height: 78 },
]

const androidKeys: PhoneKey[] = [
  { name: 'side', side: 'right', top: 150, height: 42 },
  { name: 'volume', side: 'right', top: 214, height: 84 },
]

function shadeMetal({ light, middle, dark }: PhoneMetal): ColorStop[] {
  return [
    { at: 0, color: light },
    { at: 0.06, color: middle },
    { at: 0.3, color: dark },
    { at: 0.55, color: middle },
    { at: 0.88, color: dark },
    { at: 1, color: middle },
  ]
}

// A polished rim, then the black border around the glass.
function writeRim({ light, middle, dark }: PhoneMetal): string {
  return [
    `inset 0px 0px 0px 1.5px ${light}`,
    `inset 0px 0px 0px 3px ${middle}`,
    `inset 0px 0px 0px 4px ${dark}`,
    'inset 0px 0px 3px 4px rgba(0, 0, 0, 0.9)',
    '0px 40px 60px -30px rgba(10, 12, 20, 0.5)',
  ].join(', ')
}

const LENS_GLASS = '#0a0d17'
const LENS_BLUE = '#1b2340'
const LENS_SPARK = '#6f86c9'
const FRAME_BLACK = '#050506'
const HOLE_BLACK = '#000000'

const looks = StyleSheet.create({
  phone: {
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
  },
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
  },
  key: {
    position: 'absolute',
    width: 5,
    borderWidth: 1,
    borderRadius: 2,
  },
  frame: {
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
    borderCurve: 'continuous',
    backgroundColor: FRAME_BLACK,
  },
  screen: {
    flex: 1,
    overflow: 'hidden',
    borderCurve: 'continuous',
    backgroundColor: design.background,
  },
  // Browsers cut the straight and the round part of a screen between two pixels
  // differently, which left a step in its edge. This line covers it.
  screenEdge: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: FRAME_BLACK,
    borderCurve: 'continuous',
    pointerEvents: 'none',
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingEnd: 20,
    paddingTop: 2,
  },
  iphoneStatus: {
    height: 48,
    paddingStart: 34,
  },
  androidStatus: {
    height: 40,
    paddingStart: 24,
  },
  statusOverApp: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
    zIndex: 1,
    pointerEvents: 'none',
  },
  homeLineOverApp: {
    position: 'absolute',
    bottom: 7,
    zIndex: 1,
    margin: 0,
    pointerEvents: 'none',
  },
  lightTime: {
    color: design.destructiveForeground,
  },
  lightHomeLine: {
    backgroundColor: design.destructiveForeground,
  },
  iphoneTime: {
    color: design.foreground,
    fontSize: 14.5,
    fontWeight: '600',
    letterSpacing: -0.15,
  },
  androidTime: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '500',
  },
  island: {
    position: 'absolute',
    top: 11,
    zIndex: 1,
    width: 76,
    height: 24,
    alignItems: 'flex-end',
    alignSelf: 'center',
    justifyContent: 'center',
    paddingEnd: 8,
    borderRadius: 12,
    backgroundColor: HOLE_BLACK,
  },
  lens: {
    position: 'absolute',
    top: 12,
    zIndex: 1,
    width: 18,
    height: 18,
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    backgroundColor: HOLE_BLACK,
  },
  homeLine: {
    width: 104,
    height: 4,
    alignSelf: 'center',
    marginTop: 6,
    marginBottom: 7,
    borderRadius: 2,
    backgroundColor: design.foreground,
  },
  androidHomeLine: {
    width: 84,
    height: 3,
    opacity: 0.75,
  },
})
