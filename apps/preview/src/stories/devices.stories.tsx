import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'
import { design } from 'touchmade/design'

import { BrowserDevice } from '@/devices/browser-device'
import { TabletDevice } from '@/devices/tablet-device'
import { PhoneStage } from '@/docs/phone-stage'

const meta = {
  title: 'Devices',
  component: ShownScreen,
} satisfies Meta<typeof ShownScreen>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ShownScreen() {
  return (
    <View style={looks.screen} testID="screen">
      <Text style={looks.words}>The app stands here</Text>
    </View>
  )
}

function showIphone() {
  return (
    <PhoneStage device="iphone" width={282}>
      <ShownScreen />
    </PhoneStage>
  )
}

export const Iphone: Story = { render: showIphone }

function showAndroid() {
  return (
    <PhoneStage device="android" width={282}>
      <ShownScreen />
    </PhoneStage>
  )
}

export const Android: Story = { render: showAndroid }

function showTablet() {
  return (
    <TabletDevice scale={0.5} turn="landscape">
      <ShownScreen />
    </TabletDevice>
  )
}

export const TabletLyingDown: Story = { render: showTablet }

function showUprightTablet() {
  return (
    <TabletDevice scale={0.5} turn="portrait">
      <ShownScreen />
    </TabletDevice>
  )
}

export const TabletUpright: Story = { render: showUprightTablet }

function showBrowser() {
  return (
    <BrowserDevice height={420} title="Cart screen" width={720}>
      <ShownScreen />
    </BrowserDevice>
  )
}

export const Browser: Story = { render: showBrowser }

function showIphoneFromRightToLeft() {
  return (
    <View dir="rtl" style={looks.device} testID="device">
      <PhoneStage device="iphone" width={180}>
        <ShownScreen />
      </PhoneStage>
    </View>
  )
}

async function showsTheWholeScreen({ canvas }: PlayStep) {
  const device = canvas.getByTestId('device').getBoundingClientRect()
  const screen = canvas.getByTestId('screen').getBoundingClientRect()

  const borderAtTheLeft = screen.left - device.left
  const borderAtTheRight = device.right - screen.right

  await expect(borderAtTheLeft).toBeGreaterThan(0)
  await expect(borderAtTheRight).toBeCloseTo(borderAtTheLeft, 0)
}

export const ScreenIsWholeFromRightToLeft: Story = {
  render: showIphoneFromRightToLeft,
  play: showsTheWholeScreen,
}

const looks = StyleSheet.create({
  device: {
    width: 180,
  },
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: {
    color: design.foreground,
    fontSize: 17,
  },
})
