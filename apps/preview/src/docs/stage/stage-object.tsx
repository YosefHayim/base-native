import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'
import { design } from 'touchmade/design'

import en from '@/en.json'
import { PHONE_HEIGHT, PHONE_WIDTH } from '@/home/phone-device'

import { docsColors, readStageColor } from '../docs-colors'
import { PhoneStage } from '../phone-stage'
import type { Playground } from '../playground-section/playground'
import { WindowBox } from '../window-box'
import type { WindowLook } from '../window-look'
import { narrowestWindowWithTopLinks } from '../window-widths'
import { DeviceWindow } from './device-window'
import { FittedPiece } from './fitted-piece'
import { ShownPiece } from './shown-piece'
import {
  ScreenGroundContext,
  type StageDevice,
  type StageRoom,
  type StageState,
} from './stage-state'

interface StageObjectProps {
  title: string
  showcase: ReactNode
  playground: Playground | null
  device: StageDevice
  stageState: StageState
}

const TABLET = { width: 1212, height: 852 }

// Air above and below what stands on the stage by itself.
const FILLED_PART = 0.9

// The header, the words above the component and the two bars below it.
const HEIGHT_AROUND_ROOM = 354

const windowGround = { kind: 'window' } as const

export function StageObject(props: StageObjectProps) {
  const { playground, device } = props
  const [room, setRoom] = useState<StageRoom>({ width: 1000, height: 560 })

  const isScreen = playground?.isScreen == true
  const isOnDevice = device != 'web' || isScreen

  function measureRoom(layoutEvent: LayoutChangeEvent) {
    const { width, height } = layoutEvent.nativeEvent.layout

    setRoom({ width, height })
  }

  return (
    <WindowBox
      id={isOnDevice ? 'stage-room-of-device' : 'stage-room'}
      style={isOnDevice ? looks.roomOfDevice : looks.room}
      windowLooks={isOnDevice ? deviceRoomLooks : []}
      onLayout={measureRoom}
    >
      <View style={isOnDevice ? looks.middle : looks.freeObject}>
        <View
          key={device}
          id="stage-object"
          style={[looks.object, isOnDevice == false && looks.freeObject]}
        >
          {isOnDevice && (device == 'tablet' || isScreen == false) && (
            <View id="stage-shade" aria-hidden style={looks.shade} />
          )}
          <Piece {...props} room={room} />
        </View>
      </View>
    </WindowBox>
  )
}

interface PieceProps extends StageObjectProps {
  room: StageRoom
}

function Piece({
  title,
  showcase,
  playground,
  device,
  stageState,
  room,
}: PieceProps) {
  const isScreen = playground?.isScreen == true

  const piece = (
    <ShownPiece
      playground={playground}
      showcase={showcase}
      stageState={stageState}
    />
  )
  const deviceWindow = (
    <DeviceWindow
      playground={playground}
      stageState={stageState}
      title={`${title}, ${en.sectionPreview}`}
    />
  )

  if (device == 'tablet') {
    return <Tablet room={room}>{deviceWindow}</Tablet>
  }

  if (device == 'web' && isScreen) {
    return (
      <ScreenGroundContext value={windowGround}>
        <Browser room={room}>{piece}</Browser>
      </ScreenGroundContext>
    )
  }

  if (device == 'web') {
    return <FreePiece room={room}>{piece}</FreePiece>
  }

  if (isScreen) {
    // Some screens bring a switch of their own, which stands above the phone.
    return (
      <ScreenGroundContext value={{ kind: 'phone', device, room }}>
        <FittedPiece leastTimes={0.7} mostTimes={1} room={room}>
          {piece}
        </FittedPiece>
      </ScreenGroundContext>
    )
  }

  const phoneSize = { width: PHONE_WIDTH, height: PHONE_HEIGHT }

  return (
    <PhoneStage
      device={device}
      width={PHONE_WIDTH * pickScale(phoneSize, room)}
    >
      {deviceWindow}
    </PhoneStage>
  )
}

interface DrawnDeviceProps {
  room: StageRoom
  children: ReactNode
}

// A component without a device around it. The stage grows with a tall one, so
// the room to fit it in is counted from the window.
function FreePiece({ room, children }: DrawnDeviceProps) {
  const viewport = useWindowDimensions()
  const seenHeight = Math.max(440, viewport.height - HEIGHT_AROUND_ROOM)
  const fittedRoom = {
    width: room.width,
    height: seenHeight * FILLED_PART,
  }

  if (viewport.width < narrowestWindowWithTopLinks) {
    return (
      <FittedPiece isWide={true} mostTimes={1} room={fittedRoom}>
        {children}
      </FittedPiece>
    )
  }

  return (
    <FittedPiece
      isWide={true}
      leastTimes={0.8}
      mostTimes={1.2}
      room={fittedRoom}
    >
      {children}
    </FittedPiece>
  )
}

function Tablet({ room, children }: DrawnDeviceProps) {
  const scale = pickScale(TABLET, room)
  const place = { width: TABLET.width * scale, height: TABLET.height * scale }

  return (
    <View style={place}>
      <View style={[looks.tablet, { transform: [{ scale }] }]}>
        <View style={looks.tabletScreen}>{children}</View>
        <View style={looks.tabletLens} />
      </View>
    </View>
  )
}

function Browser({ room, children }: DrawnDeviceProps) {
  const size = {
    width: Math.min(980, room.width),
    height: Math.min(640, room.height),
  }

  return (
    <View style={[looks.browser, size]}>
      <View aria-hidden style={looks.browserBar}>
        <View style={looks.browserDots}>
          <View style={looks.browserDot} />
          <View style={looks.browserDot} />
          <View style={looks.browserDot} />
        </View>
        <Text style={looks.browserAddress}>{en.stageWebAddress}</Text>
        <View style={looks.browserDots} />
      </View>
      <View style={looks.browserPage}>{children}</View>
    </View>
  )
}

function pickScale(device: StageRoom, room: StageRoom) {
  const widthScale = room.width / device.width
  const heightScale = room.height / device.height

  return Math.min(widthScale, heightScale)
}

const looks = StyleSheet.create({
  room: {
    width: '100%',
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  // A device fills the room it gets, so it may not make that room larger.
  roomOfDevice: {
    width: '100%',
    flexGrow: 1,
    minHeight: 440,
  },
  middle: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  object: {
    maxWidth: '100%',
    alignItems: 'center',
  },
  freeObject: {
    width: '100%',
  },
  shade: {
    position: 'absolute',
    start: '4%',
    end: '4%',
    bottom: -30,
    height: 44,
    borderRadius: 999,
  },
  tablet: {
    width: TABLET.width,
    height: TABLET.height,
    padding: 24,
    borderWidth: 2,
    borderColor: readStageColor('tabletRim'),
    borderRadius: 50,
    borderCurve: 'continuous',
    backgroundColor: readStageColor('tabletGlass'),
    boxShadow: `inset 0px 0px 0px 3px ${readStageColor('tabletEdge')}`,
    transformOrigin: 'top left',
  },
  tabletScreen: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 28,
    backgroundColor: design.background,
  },
  tabletLens: {
    position: 'absolute',
    top: '50%',
    left: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: readStageColor('tabletEdge'),
  },
  browser: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: `0px 40px 80px -40px ${readStageColor('stageShade')}`,
  },
  browserBar: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
    backgroundColor: docsColors.stage,
  },
  browserDots: {
    width: 48,
    flexDirection: 'row',
    gap: 7,
  },
  browserDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: design.border,
  },
  browserAddress: {
    maxWidth: 280,
    flexGrow: 1,
    flexShrink: 1,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: docsColors.surface,
    color: design.mutedForeground,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  browserPage: {
    flex: 1,
    minHeight: 0,
  },
})

const deviceRoomLooks: WindowLook[] = [
  { below: narrowestWindowWithTopLinks, look: { minHeight: 600 } },
]
