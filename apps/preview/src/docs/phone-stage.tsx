import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import {
  AndroidDevice,
  IphoneDevice,
  PHONE_HEIGHT,
  PHONE_WIDTH,
} from '@/home/phone-device'

import { WindowPhone } from './window-phone'

export type PhoneKind = 'iphone' | 'android'

interface PhoneStageProps {
  device: PhoneKind
  // How wide the whole phone is on the page. Its height follows. Without it the
  // phone is as large as the window has room for.
  width?: number
  // The app draws under the status bar and the home line too, as on a phone.
  // Give its screens FULL_PHONE_INSETS then.
  isFull?: boolean
  // White signs in the status bar, for a dark picture under them.
  hasLightSigns?: boolean
  children: ReactNode
}

// A real phone is this wide. The screen is laid out at that size and then made
// smaller, so it breaks its lines where a real phone does.
const REAL_WIDTH = 390

// What the status bar and the home line of either phone cover.
export const FULL_PHONE_INSETS = { top: 72, bottom: 26 }

// The room between the status bar and the home line, and the whole glass.
const stages = {
  iphone: {
    Device: IphoneDevice,
    roomWidth: 262,
    roomHeight: 511,
    fullHeight: 576,
  },
  android: {
    Device: AndroidDevice,
    roomWidth: 266,
    roomHeight: 524,
    fullHeight: 580,
  },
}

// A whole app screen on the phones of the front page. Everything on it works.
export function PhoneStage({
  device,
  width,
  isFull = false,
  hasLightSigns = false,
  children,
}: PhoneStageProps) {
  const { Device, roomWidth, roomHeight, fullHeight } = stages[device]
  const screenScale = roomWidth / REAL_WIDTH
  let screenHeight = roomHeight

  if (isFull) {
    screenHeight = fullHeight
  }

  const screenLook = {
    width: REAL_WIDTH,
    height: screenHeight / screenScale,
    transform: [{ scale: screenScale }],
  }

  const phone = (
    <Device hasLightSigns={hasLightSigns} isFull={isFull} isStraight={true}>
      <View style={looks.room}>
        <View style={[looks.screen, screenLook]}>{children}</View>
      </View>
    </Device>
  )

  if (width == null) {
    return <WindowPhone>{phone}</WindowPhone>
  }

  const deviceScale = width / PHONE_WIDTH

  return (
    <View style={{ width, height: PHONE_HEIGHT * deviceScale }}>
      <View style={[looks.device, { transform: [{ scale: deviceScale }] }]}>
        {phone}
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
