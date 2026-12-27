import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useWindowDimensions } from 'react-native'

import { usePageTheme } from '@/docs/use-page-theme'

import { type CardSize, fitCard } from './card-size'
import { PhoneFront } from './phone-front'
import {
  type MessageToCard,
  type MessageToRoom,
  PHONE_SCREEN,
  PIECE_ROOM,
  type PieceShownMessage,
  ROOM_ADDRESS,
  standsInPhone,
} from './room-messages'
import type { SignName } from './signs'
import type { RoomAsk } from './two-rooms'

export type LayerPlace = 'front' | 'fading-in' | 'behind' | 'waiting'

interface PieceLayerProps {
  ask: RoomAsk | null
  neighbors: readonly SignName[]
  onShown: (piece: PieceShownMessage) => void
  piece: PieceShownMessage | null
  place: LayerPlace
}

// One page inside the card. It fills the card, so nothing behind it shows.
export function PieceLayer(layer: PieceLayerProps) {
  const { ask, neighbors, onShown, piece, place } = layer
  const room = useRef<HTMLIFrameElement>(null)
  const themeMode = usePageTheme()
  const [isReady, setIsReady] = useState(false)

  const isInPhone = ask != null && standsInPhone(ask.name)
  const { height: windowHeight } = useWindowDimensions()
  const { scale } = fitCard({ isInPhone, piece, windowHeight })

  const hearRoom = useEffectEvent(function hearRoom(
    event: MessageEvent<MessageToCard>,
  ) {
    if (event.source != room.current?.contentWindow) {
      return
    }

    if (event.data.kind == 'room-ready') {
      setIsReady(true)
    }

    if (event.data.kind == 'piece-shown') {
      onShown(event.data)
    }
  })

  useEffect(function listenToRoom() {
    window.addEventListener('message', hearRoom)

    return function stopListening() {
      window.removeEventListener('message', hearRoom)
    }
  }, [])

  useEffect(
    function askRoom() {
      if (isReady == false) {
        return
      }

      if (ask == null) {
        tellRoom(room.current, { kind: 'hide-piece' })

        return
      }

      tellRoom(room.current, { kind: 'show-piece', ...ask, themeMode })
    },
    [ask, isReady, themeMode],
  )

  useEffect(
    function loadNeighbors() {
      if (isReady && neighbors.length > 0) {
        tellRoom(room.current, { kind: 'load-pieces', names: neighbors })
      }
    },
    [isReady, neighbors],
  )

  return (
    <div className="preview-layer" data-in-phone={isInPhone} data-place={place}>
      <div className="preview-glass" style={describeGlass(isInPhone, scale)}>
        <iframe
          className="preview-room"
          ref={room}
          src={ROOM_ADDRESS}
          style={describeRoom(isInPhone, scale)}
          tabIndex={-1}
          title="Preview"
        />
      </div>
      {isInPhone && <PhoneFront scale={scale} />}
    </div>
  )
}

function tellRoom(room: HTMLIFrameElement | null, message: MessageToRoom) {
  room?.contentWindow?.postMessage(message, window.location.origin)
}

function describeGlass(isInPhone: boolean, scale: CardSize['scale']) {
  if (isInPhone == false) {
    return { width: '100%', height: '100%' }
  }

  return {
    width: PHONE_SCREEN.width * scale,
    height: PHONE_SCREEN.height * scale,
    borderRadius: 54 * scale,
  }
}

function describeRoom(isInPhone: boolean, scale: CardSize['scale']) {
  const transform = `scale(${scale})`

  if (isInPhone) {
    return { ...PHONE_SCREEN, transform }
  }

  return { ...PIECE_ROOM, transform }
}
