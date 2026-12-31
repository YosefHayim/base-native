import { type ReactNode, useEffect, useState } from 'react'
import { Animated, Easing, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { useDesign } from 'touchmade/design-provider'
import { canUseNativeDriver } from 'touchmade/parts/native-driver'
import { useAnimatedValue } from 'touchmade/parts/use-animated-value'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import copy from '@/copy/home.json'
import { CameraLens } from '@/devices/camera-lens'
import { DeviceBody } from '@/devices/device-body'
import { aluminium, titanium } from '@/devices/device-colors'
import { type DeviceDrawing, DeviceSideLayer } from '@/devices/device-frame'
import { DeviceShadow } from '@/devices/device-shadow'
import { AndroidSigns, IphoneSigns } from '@/devices/phone-signs'

interface PhoneDeviceProps {
  // Seen from the front, without a visible side.
  isStraight: boolean
  // 1 is a phone of PHONE_WIDTH. The metal is drawn for the size it gets.
  scale?: number
  // The app draws under the status bar and the home line too.
  isFull?: boolean
  // The time, the signs and the home line are white, for a dark picture.
  hasLightSigns?: boolean
  children: ReactNode
}

interface PhoneBodyProps {
  isStraight: boolean
  scale: number
  children: ReactNode
  // Which way it is turned: 1 shows its left side, -1 its right side.
  turnDirection: 1 | -1
  drawing: DeviceDrawing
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

const iphone: DeviceDrawing = {
  shape: { width: PHONE_WIDTH, height: PHONE_HEIGHT, radius: 47 },
  border: 10,
  metal: titanium,
  rimTimes: 1,
  keys: [
    { name: 'action', side: 'left', start: 116, length: 24 },
    { name: 'volume up', side: 'left', start: 162, length: 46 },
    { name: 'volume down', side: 'left', start: 220, length: 46 },
    { name: 'side', side: 'right', start: 182, length: 74 },
  ],
  antennas: [
    { side: 'left', start: 74 },
    { side: 'right', start: 74 },
    { side: 'left', start: PHONE_HEIGHT - 76 },
    { side: 'right', start: PHONE_HEIGHT - 76 },
  ],
}

const android: DeviceDrawing = {
  shape: { width: PHONE_WIDTH, height: PHONE_HEIGHT, radius: 33 },
  border: 8,
  metal: aluminium,
  rimTimes: 0.9,
  keys: [
    { name: 'volume', side: 'right', start: 132, length: 82 },
    { name: 'side', side: 'right', start: 232, length: 42 },
  ],
  antennas: [
    { side: 'top', start: 60 },
    { side: 'left', start: 54 },
    { side: 'right', start: PHONE_HEIGHT - 56 },
    { side: 'bottom', start: PHONE_WIDTH - 62 },
  ],
}

export function IphoneDevice({
  isStraight,
  scale = 1,
  isFull = false,
  hasLightSigns = false,
  children,
}: PhoneDeviceProps) {
  // The clock, the signs and the home line wear the colors around the phone,
  // also when those are a design of their own, such as a dark one.
  const shownDesign = useDesign()
  const inkColor = { color: shownDesign.foreground }
  const lineColor = { backgroundColor: shownDesign.foreground }
  let signColor = shownDesign.foreground

  if (hasLightSigns) {
    signColor = design.destructiveForeground
  }

  return (
    <PhoneBody
      drawing={iphone}
      isStraight={isStraight}
      scale={scale}
      turnDirection={1}
    >
      <View
        style={[
          styles.status,
          styles.iphoneStatus,
          isFull && styles.statusOverApp,
        ]}
      >
        <Text
          style={[
            styles.iphoneTime,
            inkColor,
            hasLightSigns && styles.lightTime,
          ]}
        >
          {copy.deviceTime}
        </Text>
        <IphoneSigns color={signColor} />
      </View>
      <View style={styles.island}>
        <CameraLens side={12} />
      </View>

      {children}
      <View
        style={[
          styles.homeLine,
          lineColor,
          isFull && styles.homeLineOverApp,
          hasLightSigns && styles.lightHomeLine,
        ]}
      />
    </PhoneBody>
  )
}

export function AndroidDevice({
  isStraight,
  scale = 1,
  isFull = false,
  hasLightSigns = false,
  children,
}: PhoneDeviceProps) {
  const shownDesign = useDesign()
  const inkColor = { color: shownDesign.foreground }
  const lineColor = { backgroundColor: shownDesign.foreground }
  let signColor = shownDesign.foreground

  if (hasLightSigns) {
    signColor = design.destructiveForeground
  }

  return (
    <PhoneBody
      drawing={android}
      isStraight={isStraight}
      scale={scale}
      turnDirection={-1}
    >
      <View
        style={[
          styles.status,
          styles.androidStatus,
          isFull && styles.statusOverApp,
        ]}
      >
        <Text
          style={[
            styles.androidTime,
            inkColor,
            hasLightSigns && styles.lightTime,
          ]}
        >
          {copy.deviceTime}
        </Text>
        <AndroidSigns color={signColor} />
      </View>
      <View style={styles.lens}>
        <CameraLens side={12} />
      </View>

      {children}
      <View
        style={[
          styles.homeLine,
          lineColor,
          styles.androidHomeLine,
          isFull && styles.homeLineOverApp,
          hasLightSigns && styles.lightHomeLine,
        ]}
      />
    </PhoneBody>
  )
}

function PhoneBody({
  isStraight,
  scale,
  children,
  turnDirection,
  drawing,
}: PhoneBodyProps) {
  const [isUsed, setIsUsed] = useState(false)
  const facing = useFacing(isUsed, isStraight)
  const { width, height, radius } = drawing.shape
  const { background } = useDesign()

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

  function startUsing() {
    setIsUsed(true)
  }

  function stopUsing() {
    setIsUsed(false)
  }

  return (
    <View
      onBlur={stopUsing}
      onFocus={startUsing}
      onPointerEnter={startUsing}
      onPointerLeave={stopUsing}
    >
      <DeviceShadow
        height={height * scale}
        radius={radius * scale}
        width={width * scale}
      />

      {/* Even a turn of nothing would make the letters softer. */}
      <Animated.View style={isStraight == false && turnLook}>
        {isStraight == false &&
          EDGE_LAYERS.map(function showLayer(layer) {
            const slide = facing.interpolate({
              inputRange: [0, 1],
              outputRange: [-layer * EDGE_STEP * turnDirection, 0],
            })

            return (
              <Animated.View
                key={layer}
                style={[styles.layer, { transform: [{ translateX: slide }] }]}
              >
                <DeviceSideLayer drawing={drawing} />
              </Animated.View>
            )
          })}

        <DeviceBody drawing={drawing} scale={scale}>
          <View
            style={[styles.screen, { backgroundColor: background }]}
            testID="phone-ground"
          >
            {children}
          </View>
        </DeviceBody>
      </Animated.View>
    </View>
  )
}

// 0 is turned to the side, 1 looks straight at you.
function useFacing(isUsed: boolean, isStraight: boolean) {
  const isMotionReduced = useReducedMotion()
  const isFacing = isStraight || (isUsed && isMotionReduced == false)

  const facing = useAnimatedValue(Number(isFacing))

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

const HOLE_BLACK = '#000000'

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  screen: {
    flex: 1,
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
    fontSize: 14.5,
    fontWeight: '600',
    letterSpacing: -0.15,
  },
  androidTime: {
    fontSize: 13,
    fontWeight: '500',
  },
  island: {
    position: 'absolute',
    top: 11,
    zIndex: 1,
    width: 80,
    height: 24,
    alignItems: 'flex-end',
    alignSelf: 'center',
    justifyContent: 'center',
    paddingEnd: 6,
    borderRadius: 12,
    backgroundColor: HOLE_BLACK,
  },
  lens: {
    position: 'absolute',
    top: 11,
    zIndex: 1,
    width: 17,
    height: 17,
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
  },
  androidHomeLine: {
    width: 84,
    height: 3,
    opacity: 0.75,
  },
})
