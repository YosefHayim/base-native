import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/home.json'

import { CameraLens } from './camera-lens'
import { DeviceBody } from './device-body'
import { silver } from './device-colors'
import type { DeviceDrawing } from './device-frame'
import { DeviceShadow } from './device-shadow'
import { TabletSigns } from './phone-signs'

type TabletTurn = 'landscape' | 'portrait'

interface TabletDeviceProps {
  turn: TabletTurn
  scale: number
  children: ReactNode
}

const LONG_SIDE = 1212
const SHORT_SIDE = 852
const BORDER = 27
const LENS_SIDE = 12
const RADIUS = 50

const sharedParts = { border: BORDER, metal: silver, rimTimes: 1.6 }

export const tabletDrawings: Record<TabletTurn, DeviceDrawing> = {
  landscape: {
    ...sharedParts,
    shape: { width: LONG_SIDE, height: SHORT_SIDE, radius: RADIUS },
    keys: [
      { name: 'top', side: 'left', start: 62, length: 68 },
      { name: 'volume up', side: 'top', start: 74, length: 56 },
      { name: 'volume down', side: 'top', start: 140, length: 56 },
    ],
    antennas: [
      { side: 'left', start: 160 },
      { side: 'left', start: SHORT_SIDE - 162 },
      { side: 'right', start: 160 },
      { side: 'right', start: SHORT_SIDE - 162 },
    ],
  },
  portrait: {
    ...sharedParts,
    shape: { width: SHORT_SIDE, height: LONG_SIDE, radius: RADIUS },
    keys: [
      { name: 'top', side: 'top', start: SHORT_SIDE - 130, length: 68 },
      { name: 'volume up', side: 'right', start: 74, length: 56 },
      { name: 'volume down', side: 'right', start: 140, length: 56 },
    ],
    antennas: [
      { side: 'top', start: 160 },
      { side: 'top', start: SHORT_SIDE - 162 },
      { side: 'bottom', start: 160 },
      { side: 'bottom', start: SHORT_SIDE - 162 },
    ],
  },
}

// The camera sits in the middle of a long side, so it is above the screen when
// the tablet lies on its side.
export function TabletDevice({ turn, scale, children }: TabletDeviceProps) {
  const drawing = tabletDrawings[turn]
  const { width, height, radius } = drawing.shape

  return (
    <View>
      <DeviceShadow
        height={height * scale}
        radius={radius * scale}
        width={width * scale}
      />

      <DeviceBody drawing={drawing} scale={scale}>
        <View style={styles.screen}>
          <View aria-hidden style={styles.status}>
            <Text style={styles.time}>{copy.deviceTime}</Text>
            <TabletSigns color={design.foreground} />
          </View>
          <View style={styles.app}>{children}</View>
          <View aria-hidden style={styles.homeLine} />
        </View>
      </DeviceBody>

      <View
        style={[
          styles.lens,
          turn == 'landscape' && {
            top: LENS_START * scale,
            left: ((width - LENS_SIDE) / 2) * scale,
          },
          turn == 'portrait' && {
            top: ((height - LENS_SIDE) / 2) * scale,
            right: LENS_START * scale,
          },
        ]}
      >
        <CameraLens side={LENS_SIDE * scale} />
      </View>
    </View>
  )
}

// In the middle of the black part of the border.
const LENS_START = 11

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: design.background,
  },
  status: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 26,
  },
  time: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  app: {
    flex: 1,
    minHeight: 0,
  },
  homeLine: {
    position: 'absolute',
    bottom: 9,
    width: 300,
    height: 5,
    alignSelf: 'center',
    borderRadius: 3,
    backgroundColor: design.foreground,
    pointerEvents: 'none',
  },
  lens: {
    position: 'absolute',
    pointerEvents: 'none',
  },
})
