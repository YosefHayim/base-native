import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import {
  AndroidDevice,
  IphoneDevice,
  PHONE_HEIGHT,
  PHONE_WIDTH,
} from '@/home/phone-device'

interface PhoneStageProps {
  device: 'iphone' | 'android'
  children: ReactNode
}

// A real phone is this wide. The screen is laid out at that size and then made
// smaller, so it breaks its lines where a real phone does.
const REAL_WIDTH = 390
const DEVICE_SCALE = 1.25

// The room between the status bar and the home line.
const stages = {
  iphone: { Device: IphoneDevice, roomWidth: 262, roomHeight: 511 },
  android: { Device: AndroidDevice, roomWidth: 266, roomHeight: 524 },
}

// A whole app screen on the phones of the front page. Everything on it works.
export function PhoneStage({ device, children }: PhoneStageProps) {
  const { Device, roomWidth, roomHeight } = stages[device]
  const screenScale = roomWidth / REAL_WIDTH

  const screenLook = {
    width: REAL_WIDTH,
    height: roomHeight / screenScale,
    transform: [{ scale: screenScale }],
  }

  return (
    <View style={looks.place}>
      <View style={looks.device}>
        <Device isStraight={true}>
          <View style={looks.room}>
            <View style={[looks.screen, screenLook]}>{children}</View>
          </View>
        </Device>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  place: {
    width: PHONE_WIDTH * DEVICE_SCALE,
    height: PHONE_HEIGHT * DEVICE_SCALE,
  },
  device: {
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
    transform: [{ scale: DEVICE_SCALE }],
    transformOrigin: 'top left',
  },
  room: {
    flex: 1,
  },
  screen: {
    position: 'absolute',
    top: 0,
    left: 0,
    transformOrigin: 'top left',
  },
})
