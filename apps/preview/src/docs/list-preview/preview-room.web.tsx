import { type Href, usePathname, useRouter } from 'expo-router'
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import { ScreenGroundContext } from '@/docs/component-page/stage/stage-state'
import { readDrawnMovement } from './drawn-movement'
import { ownMovements } from './own-movements'
import { playSteps } from './play-steps'
import type { PreviewRoomProps, RoomPieceProps } from './preview-room'
import {
  type MessageToCard,
  type MessageToRoom,
  PIECE_ROOM,
  ROOM_ADDRESS,
  ROOM_NAME,
  type ShowPieceMessage,
  standsInPhone,
} from './room-messages'

const AskContext = createContext<ShowPieceMessage | null>(null)

const windowGround = {
  kind: 'window',
  device: 'web',
  onNoteChange: undefined,
} as const

// The card already is a sheet of paper, so the one of the example goes away.
const roomRules = [
  'html,body{overflow:hidden}',
  '#piece-room{position:fixed;inset:0;background:var(--tm-background)}',
  '#docs-showcase{max-width:none!important;border-color:transparent!important;border-radius:0!important;box-shadow:none!important}',
  '#piece{box-sizing:border-box;width:100%}',
  `#piece[data-in-phone=false]{max-height:${PIECE_ROOM.height}px;overflow:hidden}`,
  '#piece:not([data-in-phone=true],:has(#docs-showcase)){display:flex;flex-direction:column;align-items:center;padding:24px}',
  '#piece[data-in-phone=true]{display:flex;flex-direction:column;height:100vh;padding:54px 0 26px}',
  '#piece[data-in-phone=true]>*{flex:1;min-height:0}',
  // A phone has no browser bar.
  '*{scrollbar-width:none!important}::-webkit-scrollbar{display:none}',
].join('')

export function useIsInPreviewRoom() {
  const pathname = usePathname()
  const isInCard = useSyncExternalStore(followNothing, readIsInCard, isNever)

  return isInCard || pathname == ROOM_ADDRESS
}

function followNothing() {
  return function stopFollowing() {}
}

function readIsInCard() {
  return window.parent != window && window.name == ROOM_NAME
}

function isNever() {
  return false
}

// The page inside the card. It stays while the card asks for one component
// after the other, so only the page of that component has to load.
export function PreviewRoom({ children }: PreviewRoomProps) {
  const [ask, setAsk] = useState<ShowPieceMessage | null>(null)
  const router = useRouter()

  const showPiece = useEffectEvent(function showPiece(
    nextAsk: ShowPieceMessage,
  ) {
    showTheme(nextAsk)

    if (nextAsk.askNumber != ask?.askNumber) {
      setAsk(nextAsk)
      router.replace(`/components/${nextAsk.name}` as Href)
    }
  })

  useEffect(function listenToCard() {
    // Only the frame of the card, never the page of a visitor.
    if (readIsInCard()) {
      keepVisitorUndisturbed()
    }

    function hearCard(event: MessageEvent<MessageToRoom>) {
      if (event.origin != window.location.origin) {
        return
      }

      switch (event.data.kind) {
        case 'show-piece':
          showPiece(event.data)
          break

        case 'hide-piece':
          setAsk(null)
          break
      }
    }

    window.addEventListener('message', hearCard)
    tellCard({ kind: 'room-ready' })

    return function stopListening() {
      window.removeEventListener('message', hearCard)
    }
  }, [])

  return (
    <div id="piece-room">
      <style>{roomRules}</style>
      <AskContext value={ask}>{children}</AskContext>
    </div>
  )
}

// What the page of a component shows inside the card: only the component,
// which plays by itself.
export function RoomPiece({ name, children }: RoomPieceProps) {
  const ask = useContext(AskContext)
  const [playedRounds, setPlayedRounds] = useState(0)

  // The page of the last component may still be there for a moment.
  if (ask == null || ask.name != name) {
    return null
  }

  return (
    <PlayingPiece
      key={`${ask.askNumber} ${playedRounds}`}
      ask={ask}
      onEnd={function playAgain() {
        setPlayedRounds(playedRounds + 1)
      }}
    >
      {children}
    </PlayingPiece>
  )
}

interface PlayingPieceProps extends PreviewRoomProps {
  ask: ShowPieceMessage
  onEnd: () => void
}

function PlayingPiece({ ask, onEnd, children }: PlayingPieceProps) {
  const { askNumber, name } = ask
  const place = useRef<HTMLDivElement>(null)
  const isMotionReduced = useReducedMotion()
  const startNextRound = useEffectEvent(onEnd)
  const [isDrawn, setIsDrawn] = useState(false)
  const isInPhone = standsInPhone(name)

  useEffect(
    function tellCardWhenDrawn() {
      const watcher = new ResizeObserver(function tellSize([entry]) {
        if (entry?.target instanceof HTMLElement) {
          const { offsetWidth: width, offsetHeight: height } = entry.target

          tellCard({ kind: 'piece-shown', askNumber, width, height })
        }
      })

      let isGone = false

      async function watchDrawnPiece() {
        const piece = place.current

        if (piece == null) {
          return
        }

        await waitUntilDrawn(piece)

        if (isGone == false) {
          watcher.observe(piece)
          setIsDrawn(true)
        }
      }

      watchDrawnPiece()

      return function stopWatching() {
        isGone = true
        watcher.disconnect()
      }
    },
    [askNumber],
  )

  // With less motion it stays a picture.
  useEffect(
    function playOneRound() {
      const piece = place.current

      if (piece == null || isDrawn == false || isMotionReduced) {
        return
      }

      const steps = ownMovements[name] ?? readDrawnMovement(name, piece)

      if (steps.length == 0) {
        return
      }

      const round = new AbortController()

      async function play() {
        await playSteps(steps, round.signal)

        if (round.signal.aborted == false) {
          startNextRound()
        }
      }

      play()

      return function stopRound() {
        round.abort()
      }
    },
    [isDrawn, isMotionReduced, name],
  )

  return (
    <ScreenGroundContext value={windowGround}>
      <div data-in-phone={isInPhone} id="piece" ref={place}>
        {children}
      </div>
    </ScreenGroundContext>
  )
}

function showTheme({ themeMode }: ShowPieceMessage) {
  document.documentElement.setAttribute('data-theme', themeMode)
  document.documentElement.style.colorScheme = themeMode
}

function tellCard(message: MessageToCard) {
  window.parent.postMessage(message, window.location.origin)
}

// Letters and pictures are there, and the browser has drawn them once.
async function waitUntilDrawn(piece: HTMLElement) {
  const pictures = [...piece.querySelectorAll('img')].map(
    function loadPicture(picture) {
      return picture.decode()
    },
  )

  await Promise.allSettled([document.fonts.ready, ...pictures])
  await waitForNextFrame()
  await waitForNextFrame()
}

async function waitForNextFrame() {
  await new Promise(function wait(finish) {
    requestAnimationFrame(finish)
    // A hidden page may get no frames.
    setTimeout(finish, 50)
  })
}

// A dialog takes the cursor when it opens, a link opens a tab, a copy button
// fills the clipboard, and the theme button saves a theme for the whole
// website. Here nothing leaves the card.
function keepVisitorUndisturbed() {
  HTMLElement.prototype.focus = function stayInList() {}
  Storage.prototype.setItem = function saveNothing() {}

  // Missing on an address without https.
  if (navigator.clipboard != null) {
    navigator.clipboard.writeText = async function copyNothing() {}
  }

  window.open = function openNothing() {
    return null
  }
}
