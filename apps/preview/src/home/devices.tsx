import { useState } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import type { AppDesign } from 'touchmade/design'

import copy from '@/copy/home.json'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { WhenNear } from '@/front-page/when-near'

import { BankApp, firstBank } from './bank-app'
import { StageGlow } from './device-light'
import { FrontSection } from './front-section'
import { LaptopDevice } from './laptop-device'
import { AndroidDevice, IphoneDevice, PHONE_WIDTH } from './phone-device'
import { ShownDesign } from './shown-design'
import { narrowWindow } from './window-widths'

interface DevicesProps {
  shownDesign: AppDesign
}

export function Devices({ shownDesign }: DevicesProps) {
  const [bank, setBank] = useState(firstBank)

  const viewport = useWindowDimensions()
  const isAlone = viewport.width < narrowWindow

  const app = <BankApp bank={bank} onBankChange={setBank} />

  return (
    <FrontSection
      line={copy.devicesLine}
      lineLooks={notOnPhone}
      name="devices"
      title={copy.devicesTitle}
      titleEnd={copy.devicesTitleEnd}
    >
      <ShownDesign design={shownDesign}>
        <WindowBox
          id="front-stage-room"
          style={styles.room}
          windowLooks={roomLooks}
        >
          <WindowBox
            id="front-stage"
            style={styles.stage}
            windowLooks={stageLooks}
          >
            <WhenNear style={StyleSheet.absoluteFill}>
              <StageGlow />

              <WindowBox
                id="front-laptop"
                style={styles.laptop}
                windowLooks={notOnPhone}
              >
                <LaptopDevice>{app}</LaptopDevice>
              </WindowBox>

              <View style={styles.iphone}>
                <IphoneDevice isStraight={isAlone}>{app}</IphoneDevice>
              </View>

              <WindowBox
                id="front-android"
                style={styles.android}
                windowLooks={notOnPhone}
              >
                <AndroidDevice isStraight={false}>{app}</AndroidDevice>
              </WindowBox>
            </WhenNear>
          </WindowBox>
        </WindowBox>
      </ShownDesign>
    </FrontSection>
  )
}

const STAGE_WIDTH = 1184
const STAGE_HEIGHT = 690
const TABLET_SCALE = 0.8
const SMALL_TABLET_SCALE = 0.6

const styles = StyleSheet.create({
  room: {
    width: STAGE_WIDTH,
    height: STAGE_HEIGHT,
    alignSelf: 'center',
    marginTop: -40,
  },
  stage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: STAGE_WIDTH,
    height: STAGE_HEIGHT,
    transformOrigin: 'top left',
  },
  laptop: {
    position: 'absolute',
    top: 48,
    left: 152,
  },
  iphone: {
    position: 'absolute',
    bottom: 0,
    left: 0,
  },
  android: {
    position: 'absolute',
    right: 0,
    bottom: 0,
  },
})

// The stage is drawn at one size and gets smaller as a whole, so the room
// around it takes the matching size.
const roomLooks: WindowLook[] = [
  {
    below: 1240,
    look: {
      width: STAGE_WIDTH * TABLET_SCALE,
      height: STAGE_HEIGHT * TABLET_SCALE,
      marginTop: 0,
    },
  },
  {
    below: 1004,
    look: {
      width: STAGE_WIDTH * SMALL_TABLET_SCALE,
      height: STAGE_HEIGHT * SMALL_TABLET_SCALE,
    },
  },
  { below: narrowWindow, look: { width: PHONE_WIDTH, height: 600 } },
]

const stageLooks: WindowLook[] = [
  { below: 1240, look: { transform: `scale(${TABLET_SCALE})` } },
  { below: 1004, look: { transform: `scale(${SMALL_TABLET_SCALE})` } },
  {
    below: narrowWindow,
    look: { width: PHONE_WIDTH, height: 600, transform: 'scale(1)' },
  },
]

const notOnPhone: WindowLook[] = [
  { below: narrowWindow, look: { display: 'none' } },
]
