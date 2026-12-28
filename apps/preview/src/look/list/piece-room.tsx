import {
  type ComponentType,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import { installThemeColors } from '@/docs/theme-document'

import { pieces } from './pieces'
import { type PlayStep, playSteps } from './play-steps'
import {
  type MessageToCard,
  type MessageToRoom,
  type ShowPieceMessage,
  standsInPhone,
} from './room-messages'
import type { SignName } from './signs'

// The card already is a sheet of paper, so the one of the example goes away.
const roomRules = [
  'html,body{overflow:hidden}',
  '#piece-room{position:fixed;inset:0;background:var(--tm-background)}',
  '#docs-showcase{max-width:none!important;border-color:transparent!important;border-radius:0!important;box-shadow:none!important}',
  '#piece{width:100%}',
  '#piece[data-in-phone=true]{box-sizing:border-box;display:flex;flex-direction:column;height:100vh;padding:54px 0 26px}',
  '#piece[data-in-phone=true]>*{flex:1;min-height:0}',
  // A phone has no browser bar.
  '*{scrollbar-width:none}::-webkit-scrollbar{display:none}',
].join('')

interface ShownPiece {
  askNumber: number
  name: SignName
  Piece: ComponentType
  steps: readonly PlayStep[]
}

// The page inside the card: one component that plays by itself.
export function PieceRoom() {
  const [shownPiece, setShownPiece] = useState<ShownPiece | null>(null)

  useEffect(function listenToCard() {
    let lastAskNumber = 0

    installThemeColors()
    keepCursorOfReader()

    async function showPiece({ askNumber, name }: ShowPieceMessage) {
      if (askNumber == lastAskNumber) {
        return
      }

      lastAskNumber = askNumber

      const { load, steps } = pieces[name]
      const Piece = await load()

      if (askNumber == lastAskNumber) {
        setShownPiece({ askNumber, name, Piece, steps })
      }
    }

    function hearCard(event: MessageEvent<MessageToRoom>) {
      if (event.origin != window.location.origin) {
        return
      }

      switch (event.data.kind) {
        case 'show-piece':
          showTheme(event.data)
          showPiece(event.data)
          break

        case 'load-pieces':
          for (const name of event.data.names) {
            pieces[name].load()
          }
          break

        case 'hide-piece':
          lastAskNumber = 0
          setShownPiece(null)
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
      {shownPiece != null && (
        <PieceInRounds key={shownPiece.askNumber} shownPiece={shownPiece} />
      )}
    </div>
  )
}

interface PieceInRoundsProps {
  shownPiece: ShownPiece
}

// After the last step the component starts from the beginning.
function PieceInRounds({ shownPiece }: PieceInRoundsProps) {
  const [playedRounds, setPlayedRounds] = useState(0)

  return (
    <PlayingPiece
      key={playedRounds}
      onEnd={function playAgain() {
        setPlayedRounds(playedRounds + 1)
      }}
      shownPiece={shownPiece}
    />
  )
}

interface PlayingPieceProps {
  onEnd: () => void
  shownPiece: ShownPiece
}

function PlayingPiece({ onEnd, shownPiece }: PlayingPieceProps) {
  const { askNumber, name, Piece, steps } = shownPiece
  const place = useRef<HTMLDivElement>(null)
  const isMotionReduced = useReducedMotion()
  const startNextRound = useEffectEvent(onEnd)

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

  useEffect(
    function playOneRound() {
      if (isMotionReduced || steps.length == 0) {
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
    [isMotionReduced, steps],
  )

  return (
    <div data-in-phone={standsInPhone(name)} id="piece" ref={place}>
      <Piece />
    </div>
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

// A dialog takes the cursor when it opens. Here it must leave it in the list.
function keepCursorOfReader() {
  HTMLElement.prototype.focus = function stayInList() {}
}
