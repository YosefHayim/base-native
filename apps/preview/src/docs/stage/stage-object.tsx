import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'

import { BrowserDevice } from '@/devices/browser-device'
import { TabletDevice, tabletDrawings } from '@/devices/tablet-device'
import en from '@/en.json'

import type { Playground } from '../playground-section/playground'
import { WALK_NOTE_HEIGHT, WalkNote, type WalkNoteWords } from '../walk-note'
import { WindowBox } from '../window-box'
import type { WindowLook } from '../window-look'
import { narrowestWindowWithTopLinks } from '../window-widths'
import { DeviceWindow } from './device-window'
import { FittedPiece } from './fitted-piece'
import { Phones } from './phones'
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
  // How far the title and the command box reach down beside a phone.
  wordsBesideHeight: number
}

// Air above and below what stands on the stage by itself.
const FILLED_PART = 0.9

// The header, the words above the component and the two bars below it.
const HEIGHT_AROUND_ROOM = 354

// Where the shadow of a tablet or a browser falls.
const ROOM_FOR_SHADOW = 16

const GAP_ABOVE_NOTE = 24

export function StageObject(props: StageObjectProps) {
  const { playground, device } = props
  const [room, setRoom] = useState<StageRoom>({ width: 1000, height: 560 })

  const isScreen = playground?.isScreen == true
  const isOnDevice = device != 'web' || isScreen

  function measureRoom(layoutEvent: LayoutChangeEvent) {
    const { width, height } = layoutEvent.nativeEvent.layout

    // While the code is shown, the room is hidden and has no size.
    if (width > 0 && height > 0) {
      setRoom({ width, height })
    }
  }

  return (
    <WindowBox
      id={isOnDevice ? 'stage-room-of-device' : 'stage-room'}
      style={isOnDevice ? looks.roomOfDevice : looks.room}
      windowLooks={isOnDevice ? deviceRoomLooks : []}
      onLayout={measureRoom}
    >
      <View
        style={[
          isOnDevice ? looks.middle : looks.freeObject,
          device == 'phone' && looks.belowSwitch,
        ]}
      >
        <View
          key={device}
          id="stage-object"
          style={[looks.object, isOnDevice == false && looks.freeObject]}
        >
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
  wordsBesideHeight,
  room,
}: PieceProps) {
  const [note, setNote] = useState<WalkNoteWords | null>(null)
  let windowRoom = room

  if (note != null) {
    const heightOfNote = WALK_NOTE_HEIGHT + GAP_ABOVE_NOTE

    windowRoom = { width: room.width, height: room.height - heightOfNote }
  }

  if (device == 'phone') {
    return (
      <Phones
        wordsBesideHeight={wordsBesideHeight}
        playground={playground}
        room={room}
        showcase={showcase}
        stageState={stageState}
        title={title}
      />
    )
  }

  if (device == 'tablet') {
    return (
      <View style={looks.windowWithNote}>
        <Tablet room={windowRoom}>
          <DeviceWindow
            playground={playground}
            showcase={showcase}
            stageState={{ ...stageState, onNoteChange: setNote }}
            title={`${title}, ${en.stageTablet}`}
          />
        </Tablet>

        {note != null && <WalkNote {...note} />}
      </View>
    )
  }

  const piece = (
    <ShownPiece
      playground={playground}
      showcase={showcase}
      stageState={stageState}
    />
  )

  if (playground?.isScreen == true) {
    return (
      <View style={looks.windowWithNote}>
        <Browser room={windowRoom} title={title} onNoteChange={setNote}>
          {piece}
        </Browser>

        {note != null && <WalkNote {...note} />}
      </View>
    )
  }

  return <FreePiece room={room}>{piece}</FreePiece>
}

interface DrawnDeviceProps {
  room: StageRoom
  children: ReactNode
}

interface BrowserProps extends DrawnDeviceProps {
  title: string
  onNoteChange: (note: WalkNoteWords | null) => void
}

// Its back button leads back through the app in it.
function Browser({ room, title, onNoteChange, children }: BrowserProps) {
  const [way, setWay] = useState<{ goBack: (() => void) | null }>({
    goBack: null,
  })

  return (
    <ScreenGroundContext
      value={{
        kind: 'window',
        device: 'web',
        onBackChange(goBack) {
          setWay({ goBack })
        },
        onNoteChange,
      }}
    >
      <BrowserDevice
        height={Math.min(640, room.height - ROOM_FOR_SHADOW)}
        title={title}
        width={Math.min(980, room.width)}
        onBack={way.goBack}
      >
        {children}
      </BrowserDevice>
    </ScreenGroundContext>
  )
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

// Upright where that makes it larger, as in the window of a phone.
function Tablet({ room, children }: DrawnDeviceProps) {
  const freeRoom = { width: room.width, height: room.height - ROOM_FOR_SHADOW }
  const landscapeScale = pickScale(tabletDrawings.landscape.shape, freeRoom)
  const portraitScale = pickScale(tabletDrawings.portrait.shape, freeRoom)

  if (portraitScale > landscapeScale) {
    return (
      <TabletDevice scale={portraitScale} turn="portrait">
        {children}
      </TabletDevice>
    )
  }

  return (
    <TabletDevice scale={landscapeScale} turn="landscape">
      {children}
    </TabletDevice>
  )
}

function pickScale(device: StageRoom, room: StageRoom) {
  const widthScale = room.width / device.width
  const heightScale = room.height / device.height
  const fittedWidth = device.width * Math.min(widthScale, heightScale)

  // The middle of an even width is a whole pixel, which keeps lines sharp.
  return (Math.floor(fittedWidth / 2) * 2) / device.width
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
  // The switch has its place before the room is measured.
  belowSwitch: {
    justifyContent: 'flex-start',
  },
  object: {
    maxWidth: '100%',
    alignItems: 'center',
  },
  freeObject: {
    width: '100%',
  },
  windowWithNote: {
    maxWidth: '100%',
    alignItems: 'center',
    gap: GAP_ABOVE_NOTE,
  },
})

const deviceRoomLooks: WindowLook[] = [
  { below: narrowestWindowWithTopLinks, look: { minHeight: 600 } },
]
