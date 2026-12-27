import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import {
  AndroidDevice,
  IphoneDevice,
  PHONE_HEIGHT,
  PHONE_WIDTH,
} from '@/home/phone-device'

export type PhoneKind = 'iphone' | 'android'

interface PhoneStageProps {
  device: PhoneKind
  // How wide the whole phone is on the page. Its height follows.
  width?: number
  children: ReactNode
}

// A real phone is this wide. The screen is laid out at that size and then made
// smaller, so it breaks its lines where a real phone does.
const REAL_WIDTH = 390

export const FULL_PHONE_WIDTH = PHONE_WIDTH * 1.25

// The room between the status bar and the home line.
const stages = {
  iphone: { Device: IphoneDevice, roomWidth: 262, roomHeight: 511 },
  android: { Device: AndroidDevice, roomWidth: 266, roomHeight: 524 },
}

// A whole app screen on the phones of the front page. Everything on it works.
export function PhoneStage({
  device,
  width = FULL_PHONE_WIDTH,
  children,
}: PhoneStageProps) {
  const { Device, roomWidth, roomHeight } = stages[device]
  const screenScale = roomWidth / REAL_WIDTH
  const deviceScale = width / PHONE_WIDTH

  const screenLook = {
    width: REAL_WIDTH,
    height: roomHeight / screenScale,
    transform: [{ scale: screenScale }],
  }

  return (
    <View style={{ width, height: PHONE_HEIGHT * deviceScale }}>
      <View style={[looks.device, { transform: [{ scale: deviceScale }] }]}>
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
  device: {
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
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
