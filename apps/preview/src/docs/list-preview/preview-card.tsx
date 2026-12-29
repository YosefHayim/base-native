import { useEffect, useReducer, useState } from 'react'
import { useWindowDimensions } from 'react-native'

import { topBarHeight } from '@/docs/shell/docs-top-bar'
import { Sign } from '../signs/sign'
import { cardRules } from './card-rules'
import { type CardRoom, fitCard } from './card-size'
import { type LayerPlace, PieceLayer } from './piece-layer'
import { standsInPhone } from './room-messages'
import {
  emptyRooms,
  followNews,
  type RoomSide,
  readBackSide,
  type TwoRooms,
} from './two-rooms'
import type { PointedPiece } from './use-pointed-piece'

interface PreviewCardProps {
  pointed: PointedPiece | null
}

const WINDOW_MARGIN = 16
const HIGHEST_TOP = topBarHeight + WINDOW_MARGIN
// How near the pointer may come to a round corner of the card.
const POINTER_ROOM = 34
// A little longer than the fades in card-rules.ts.
const CARD_IS_GONE = 200
const PIECE_IS_THERE = 240
// A first component that needs longer shows its sign meanwhile.
const LONGEST_WAIT = 150
const ONE_MOMENT = 40

// One card for the whole list. It glides from name to name, and the pages
// inside it show the real components. Nothing in it can be pressed or read
// aloud.
export function PreviewCard({ pointed }: PreviewCardProps) {
  const { height: windowHeight } = useWindowDimensions()
  const [rooms, tellNews] = useReducer(followNews, emptyRooms)
  const [hasWaited, setHasWaited] = useState(false)
  const [isSettled, setIsSettled] = useState(false)
  const [hasSecondRoom, setHasSecondRoom] = useState(false)
  const [lastPointed, setLastPointed] = useState(pointed)

  if (pointed != null && pointed != lastPointed) {
    setLastPointed(pointed)
  }

  const { front, isFading } = rooms
  const name = pointed?.name
  const hasPiece = front != null

  // The second page only loads for the second component.
  if (hasPiece && hasSecondRoom == false && rooms[front].ask?.name != name) {
    setHasSecondRoom(true)
  }

  const isWaiting = name != null && hasPiece == false
  const isOpen = name != null && (hasPiece || hasWaited)
  const isPieceBehind = rooms[readBackSide(rooms)].ask != null
  const isSignShown =
    hasWaited && (hasPiece == false || (isFading && isPieceBehind == false))

  useEffect(
    function followName() {
      if (name != null) {
        tellNews({ kind: 'pointed', name })

        return
      }

      const leaving = setTimeout(function emptyCard() {
        setHasWaited(false)
        tellNews({ kind: 'left' })
      }, CARD_IS_GONE)

      return function stay() {
        clearTimeout(leaving)
      }
    },
    [name],
  )

  useEffect(
    function openWithSign() {
      if (isWaiting == false) {
        return
      }

      const waiting = setTimeout(function stopWaiting() {
        setHasWaited(true)
      }, LONGEST_WAIT)

      return function pieceCame() {
        clearTimeout(waiting)
      }
    },
    [isWaiting],
  )

  useEffect(
    function finishFade() {
      if (isFading == false) {
        return
      }

      const fading = setTimeout(function tellFaded() {
        tellNews({ kind: 'faded' })
      }, PIECE_IS_THERE)

      return function stopFade() {
        clearTimeout(fading)
      }
    },
    [isFading],
  )

  // Only a card that is already there glides. A new one opens in its place.
  useEffect(
    function glideFromNowOn() {
      if (isOpen == false) {
        return
      }

      const opening = setTimeout(function settle() {
        setIsSettled(true)
      }, ONE_MOMENT)

      return function closeCard() {
        clearTimeout(opening)
        setIsSettled(false)
      }
    },
    [isOpen],
  )

  function pickPlace(side: RoomSide): LayerPlace {
    if (side == front && isFading && (isPieceBehind || isSignShown)) {
      return 'fading-in'
    }

    if (side == front) {
      return 'front'
    }

    if (isFading && isPieceBehind) {
      return 'behind'
    }

    return 'waiting'
  }

  if (lastPointed == null) {
    return null
  }

  const { middle, listEnd, cardWidth, questionHeight } = lastPointed
  const lowestEnd = windowHeight - questionHeight - WINDOW_MARGIN
  const cardRoom = {
    width: cardWidth,
    height: lowestEnd - HIGHEST_TOP,
  }
  const size = pickSize(rooms, cardRoom)
  const lowestTop = lowestEnd - size.height
  const top = Math.max(
    HIGHEST_TOP,
    Math.min(middle - size.height / 2, lowestTop),
  )

  const pointerTop = Math.max(
    top + POINTER_ROOM,
    Math.min(middle, top + size.height - POINTER_ROOM),
  )

  return (
    <div
      aria-hidden
      data-glides={isSettled}
      data-open={isOpen}
      id="preview-card"
      inert
      style={{ left: listEnd }}
    >
      <style>{cardRules}</style>

      <div
        id="preview-paper"
        style={{
          width: size.width,
          height: size.height,
          transform: `translateY(${top}px)`,
        }}
      >
        {isSignShown && (
          <div id="preview-wait">
            <Sign href={`/components/${lastPointed.name}`} size={56} />
          </div>
        )}

        <PieceLayer
          ask={rooms.first.ask}
          cardRoom={cardRoom}
          onShown={function keepFirst(piece) {
            tellNews({ kind: 'shown', side: 'first', piece })
          }}
          piece={rooms.first.shown}
          place={pickPlace('first')}
        />

        {hasSecondRoom && (
          <PieceLayer
            ask={rooms.second.ask}
            cardRoom={cardRoom}
            onShown={function keepSecond(piece) {
              tellNews({ kind: 'shown', side: 'second', piece })
            }}
            piece={rooms.second.shown}
            place={pickPlace('second')}
          />
        )}
      </div>

      <svg
        aria-hidden
        height="26"
        id="preview-pointer"
        style={{ transform: `translateY(${pointerTop - 13}px)` }}
        viewBox="0 0 12 26"
        width="12"
      >
        <path d="M12 1c0 5-3 6.5-8.5 10.2a2.2 2.2 0 0 0 0 3.6C9 18.5 12 20 12 25" />
      </svg>
    </div>
  )
}

function pickSize(rooms: TwoRooms, cardRoom: CardRoom) {
  if (rooms.front == null) {
    return fitCard({ isInPhone: false, piece: null, room: cardRoom })
  }

  const { ask, shown: piece } = rooms[rooms.front]
  const isInPhone = ask != null && standsInPhone(ask.name)

  return fitCard({ isInPhone, piece, room: cardRoom })
}
