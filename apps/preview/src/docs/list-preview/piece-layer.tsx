import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { usePageTheme } from '@/docs/theme/use-page-theme'
import { type CardRoom, type CardSize, fitCard } from './card-size'
import { PhoneFront } from './phone-front'
import {
  type MessageToCard,
  type MessageToRoom,
  PHONE_SCREEN,
  PIECE_ROOM,
  type PieceShownMessage,
  ROOM_ADDRESS,
  ROOM_NAME,
  standsInPhone,
} from './room-messages'
import type { RoomAsk } from './two-rooms'

export type LayerPlace = 'front' | 'fading-in' | 'behind' | 'waiting'

// A preview never asks the visitor for anything, and never makes a sound.
const FORBIDDEN =
  "camera 'none'; microphone 'none'; geolocation 'none'; autoplay 'none'; fullscreen 'none'; clipboard-read 'none'; clipboard-write 'none'"

interface PieceLayerProps {
  ask: RoomAsk | null
  cardRoom: CardRoom
  onShown: (piece: PieceShownMessage) => void
  piece: PieceShownMessage | null
  place: LayerPlace
}

// One page inside the card. It fills the card, so nothing behind it shows.
export function PieceLayer(layer: PieceLayerProps) {
  const { ask, cardRoom, onShown, piece, place } = layer
  const room = useRef<HTMLIFrameElement>(null)
  const themeMode = usePageTheme()
  const [isReady, setIsReady] = useState(false)

  const isInPhone = ask != null && standsInPhone(ask.name)
  const { scale } = fitCard({ isInPhone, piece, room: cardRoom })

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

  return (
    <div className="preview-layer" data-in-phone={isInPhone} data-place={place}>
      <div className="preview-glass" style={describeGlass(isInPhone, scale)}>
        <iframe
          allow={FORBIDDEN}
          className="preview-room"
          name={ROOM_NAME}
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
