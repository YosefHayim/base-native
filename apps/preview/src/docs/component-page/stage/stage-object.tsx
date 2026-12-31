import { type ReactNode, useState } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'

import { BROWSER_BARS_HEIGHT, BrowserDevice } from '@/devices/browser-device'
import { TabletDevice, tabletDrawings } from '@/devices/tablet-device'
import type { Playground } from '@/docs/playground-section/playground'
import {
  WALK_NOTE_HEIGHT,
  WalkNote,
  type WalkNoteWords,
} from '@/docs/stages/walk-note'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestWindowWithTopLinks } from '@/docs/window/window-widths'
import en from '@/en.json'
import { DeviceWindow } from './device-window'
import { FittedPiece } from './fitted-piece'
import type { PhoneChoice } from './phone-choice'
import { Phones } from './phones'
import { ShownPiece } from './shown-piece'
import {
  FILLED_PART,
  GUESSED_ROOM,
  HEIGHT_AROUND_ROOM,
  LEAST_TIMES_FREE,
  LOWEST_ROOM,
  MOST_TIMES_FREE,
} from './stage-sizes'
import {
  ScreenGroundContext,
  type StageDevice,
  type StageRoom,
  type StageState,
} from './stage-state'
import { useDrawnSize } from './use-drawn-size'
import { useScreenHeight } from './use-screen-height'

interface StageObjectProps {
  title: string
  showcase: ReactNode
  playground: Playground | null
  device: StageDevice
  stageState: StageState
  // How far the title and the command box reach down beside a phone.
  wordsBesideHeight: number
  // Null until somebody chooses.
  chosenPhones: PhoneChoice | null
  onPhonesChoose: (phones: PhoneChoice) => void
}

// Where the shadow of a tablet or a browser falls.
const ROOM_FOR_SHADOW = 16

const GAP_ABOVE_NOTE = 24

export function StageObject(props: StageObjectProps) {
  const { device } = props
  const { size: measuredRoom, viewRef, measure } = useDrawnSize()

  // A window of a browser is as tall as its screen, and the stage grows with it.
  const isOnDevice = device != 'web'

  return (
    <WindowBox
      id={isOnDevice ? 'stage-room-of-device' : 'stage-room'}
      ref={viewRef}
      style={isOnDevice ? styles.roomOfDevice : styles.room}
      windowLooks={isOnDevice ? deviceRoomLooks : []}
      onLayout={measure}
    >
      {/* All of it glides aside together when the settings need the room. */}
      <View
        id="stage-glide"
        style={[
          isOnDevice ? styles.middle : styles.freeObject,
          device == 'phone' && styles.belowSwitch,
        ]}
      >
        <View
          key={device}
          id="stage-object"
          style={[styles.object, isOnDevice == false && styles.freeObject]}
        >
          <Piece
            {...props}
            isRoomKnown={measuredRoom != null}
            room={measuredRoom ?? GUESSED_ROOM}
          />
        </View>
      </View>
    </WindowBox>
  )
}

interface PieceProps extends StageObjectProps {
  room: StageRoom
  isRoomKnown: boolean
}

function Piece({
  title,
  showcase,
  playground,
  device,
  stageState,
  wordsBesideHeight,
  chosenPhones,
  onPhonesChoose,
  room,
  isRoomKnown,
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
        chosenPhones={chosenPhones}
        onChoose={onPhonesChoose}
        isRoomKnown={isRoomKnown}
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
      <View dir={stageState.direction} style={styles.windowWithNote}>
        <Tablet room={windowRoom}>
          <DeviceWindow
            isSeen={true}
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
      <View style={styles.windowWithNote}>
        <Browser room={room} title={title} onNoteChange={setNote}>
          {piece}
        </Browser>

        {note != null && <WalkNote {...note} />}
      </View>
    )
  }

  return (
    <FreePiece isRoomKnown={isRoomKnown} room={room}>
      {piece}
    </FreePiece>
  )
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
  const { screenHeight, screenRef } = useScreenHeight()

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
        height={screenHeight + BROWSER_BARS_HEIGHT}
        title={title}
        width={Math.min(980, room.width)}
        onBack={way.goBack}
      >
        <View ref={screenRef} style={styles.windowScreen}>
          {children}
        </View>
      </BrowserDevice>
    </ScreenGroundContext>
  )
}

interface FreePieceProps extends DrawnDeviceProps {
  isRoomKnown: boolean
}

// A component without a device around it. The stage grows with a tall one, so
// the room to fit it in is counted from the window.
function FreePiece({ room, isRoomKnown, children }: FreePieceProps) {
  const viewport = useWindowDimensions()
  const freeHeight = viewport.height - HEIGHT_AROUND_ROOM
  const seenHeight = Math.max(LOWEST_ROOM, freeHeight)
  const fittedRoom = {
    width: room.width,
    height: seenHeight * FILLED_PART,
  }

  let mostTimes = MOST_TIMES_FREE
  let leastTimes = LEAST_TIMES_FREE

  if (viewport.width < narrowestWindowWithTopLinks) {
    mostTimes = 1
    leastTimes = 1
  }

  return (
    <FittedPiece
      isRoomKnown={isRoomKnown}
      isWide={true}
      leastTimes={leastTimes}
      mostTimes={mostTimes}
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

const styles = StyleSheet.create({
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
  windowScreen: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
})

const deviceRoomLooks: WindowLook[] = [
  { below: narrowestWindowWithTopLinks, look: { minHeight: 600 } },
]
