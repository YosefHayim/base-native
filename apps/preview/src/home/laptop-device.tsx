import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/home.json'
import { readDeviceColor } from '@/docs/theme/docs-colors'

import { type ColorStop, Glass, GroundShadow, Metal } from './device-light'

interface LaptopDeviceProps {
  children: ReactNode
}

const LAPTOP_WIDTH = 880
const LID_WIDTH = 770
const LID_HEIGHT = 508
const LID_BORDER = 13
const LID_CHIN = 20
const SCREEN_WIDTH = LID_WIDTH - LID_BORDER * 2
const SCREEN_HEIGHT = LID_HEIGHT - LID_BORDER - LID_CHIN
const BASE_HEIGHT = 20
const BROWSER_HEIGHT = 46

export function LaptopDevice({ children }: LaptopDeviceProps) {
  return (
    <View style={styles.laptop}>
      <GroundShadow />

      <View style={styles.lid}>
        <View style={styles.webcam} />
        <View style={styles.screen}>
          <BrowserBar />
          <View style={styles.page}>{children}</View>
          <Glass height={SCREEN_HEIGHT} width={SCREEN_WIDTH} />
        </View>
      </View>

      <View style={styles.hinge} />

      <View style={styles.base}>
        <Metal
          height={BASE_HEIGHT}
          radius={0}
          stops={baseStops}
          width={LAPTOP_WIDTH}
        />
        <View style={styles.notch} />
        <View style={styles.baseEnds} />
      </View>
    </View>
  )
}

function BrowserBar() {
  return (
    <View style={styles.browser}>
      <Metal
        height={BROWSER_HEIGHT}
        radius={0}
        stops={browserStops}
        width={SCREEN_WIDTH}
      />

      <View style={styles.lights}>
        {LIGHTS.map(function showLight(color) {
          return (
            <View
              key={color}
              style={[styles.light, { backgroundColor: color }]}
            />
          )
        })}
      </View>

      <View style={styles.tools}>
        <Icon height={15} name="chevron-left" width={15} />
        <Icon height={15} name="chevron-right" width={15} />
      </View>

      <View style={styles.address}>
        <Icon height={11} name="lock" width={11} />
        <Text style={styles.addressLetters}>{copy.deviceAddress}</Text>
        <Icon height={12} name="refresh" width={12} />
      </View>

      <View style={styles.tools}>
        <Icon height={15} name="share" width={15} />
        <Icon height={15} name="plus" width={15} />
      </View>
    </View>
  )
}

const LIGHTS = ['#ff5f57', '#febc2e', '#28c840']
const LID_BLACK = '#0a0a0c'
const HINGE_BLACK = '#26272b'
const WEBCAM_BLUE = '#1c2747'

// The front of the base, seen from a little above.
const baseStops: ColorStop[] = [
  { at: 0, color: readDeviceColor('baseTop') },
  { at: 0.14, color: readDeviceColor('baseUpper') },
  { at: 0.46, color: readDeviceColor('baseMiddle') },
  { at: 0.78, color: readDeviceColor('baseLower') },
  { at: 1, color: readDeviceColor('baseBottom') },
]

const browserStops: ColorStop[] = [
  { at: 0, color: readDeviceColor('browserTop') },
  { at: 1, color: readDeviceColor('browserBottom') },
]

const lidShadow = [
  `inset 0px 0px 0px 1px ${readDeviceColor('lidLine')}`,
  `inset 0px 0px 0px 2.5px ${readDeviceColor('lidEdge')}`,
  `0px 0px 0px 1px ${readDeviceColor('lidRim')}`,
].join(', ')

const baseEndsShadow = [
  'inset 14px 0px 14px -10px rgba(40, 43, 50, 0.5)',
  'inset -14px 0px 14px -10px rgba(40, 43, 50, 0.5)',
].join(', ')

const notchShadow = [
  `inset 12px 0px 10px -8px ${readDeviceColor('notchEdge')}`,
  `inset -12px 0px 10px -8px ${readDeviceColor('notchEdge')}`,
].join(', ')

const styles = StyleSheet.create({
  laptop: {
    width: LAPTOP_WIDTH,
    alignItems: 'center',
  },
  lid: {
    width: LID_WIDTH,
    height: LID_HEIGHT,
    paddingHorizontal: LID_BORDER,
    paddingTop: LID_BORDER,
    paddingBottom: LID_CHIN,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    backgroundColor: LID_BLACK,
    boxShadow: lidShadow,
  },
  webcam: {
    position: 'absolute',
    top: 5,
    width: 4,
    height: 4,
    alignSelf: 'center',
    borderRadius: 2,
    backgroundColor: WEBCAM_BLUE,
  },
  screen: {
    flex: 1,
    overflow: 'hidden',
    borderTopLeftRadius: 9,
    borderTopRightRadius: 9,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: design.background,
  },
  page: {
    flex: 1,
    minHeight: 0,
  },
  hinge: {
    width: 734,
    height: 5,
    backgroundColor: HINGE_BLACK,
  },
  base: {
    width: LAPTOP_WIDTH,
    height: BASE_HEIGHT,
    alignItems: 'center',
    overflow: 'hidden',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
  },
  baseEnds: {
    ...StyleSheet.absoluteFill,
    boxShadow: baseEndsShadow,
  },
  notch: {
    width: 122,
    height: 8,
    borderBottomLeftRadius: 9,
    borderBottomRightRadius: 9,
    backgroundColor: readDeviceColor('notch'),
    boxShadow: notchShadow,
  },
  browser: {
    height: BROWSER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: readDeviceColor('browserLine'),
  },
  lights: {
    flexDirection: 'row',
    gap: 8,
  },
  light: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  tools: {
    flexDirection: 'row',
    gap: 14,
  },
  address: {
    maxWidth: 340,
    height: 28,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: 'auto',
    borderRadius: 8,
    backgroundColor: readDeviceColor('address'),
  },
  addressLetters: {
    color: design.foreground,
    fontSize: 12.5,
  },
})
