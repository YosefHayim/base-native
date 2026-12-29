import { useRef, useState } from 'react'
import {
  Animated,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
  type ViewInstance,
} from 'react-native'

import { useReducedMotion } from '../hooks/use-reduced-motion'

interface ReadingPlaceOptions {
  // Where someone stopped last time.
  firstPartId?: string | undefined
  onPartChange?: ((partId: string) => void) | undefined
  // From 0 at the first word to 1 at the last one.
  onRead?: ((readShare: number) => void) | undefined
}

interface PartPlace {
  top: number
  height: number
}

interface WaitingJump {
  partId: string
  // How far inside the part, from 0 at its first line to 1 at its last one.
  shareOfPart: number
}

// The part of the last jump. Near the end of the text it can't reach the top of
// the screen, and is still the one that was asked for.
interface ChosenPart {
  partId: string
  top: number
  // How near the scrolling came to it so far.
  nearestDistance: number
}

// Room above a part that was jumped to.
const JUMP_GAP = 20

// Knows which part of a long text someone reads, and finds it again after the
// text changed its size.
export function useReadingPlace({
  firstPartId,
  onPartChange,
  onRead,
}: ReadingPlaceOptions) {
  const isMotionReduced = useReducedMotion()
  const scroller = useRef<ScrollViewInstance>(null)
  const page = useRef<ViewInstance>(null)
  const partViews = useRef(new Map<string, ViewInstance>())
  const partPlaces = useRef(new Map<string, PartPlace>())
  const scrolledTo = useRef(0)
  const waitingJump = useRef<WaitingJump | null>(null)
  const chosenPart = useRef<ChosenPart | null>(null)
  const isFirstLayout = useRef(true)

  const [currentPartId, setCurrentPartId] = useState<string | null>(null)
  const [readShare] = useState(function startUnread() {
    return new Animated.Value(0)
  })

  function keepPart(partId: string, partView: ViewInstance | null) {
    // React also lets go of a part for a moment while it draws again, so its
    // place is kept until the next measuring.
    if (partView == null) {
      partViews.current.delete(partId)
      return
    }

    partViews.current.set(partId, partView)
  }

  function measureParts() {
    if (isFirstLayout.current && firstPartId != null) {
      waitingJump.current = { partId: firstPartId, shareOfPart: 0 }
    }

    isFirstLayout.current = false

    for (const partId of partPlaces.current.keys()) {
      if (partViews.current.has(partId) == false) {
        partPlaces.current.delete(partId)
      }
    }

    for (const [partId, partView] of partViews.current) {
      measurePart(partId, partView)
    }
  }

  function measurePart(partId: string, partView: ViewInstance) {
    if (page.current == null) {
      return
    }

    partView.measureLayout(
      page.current,
      function rememberPlace(_left, top, _width, height) {
        partPlaces.current.set(partId, { top, height })

        const jump = waitingJump.current

        if (jump?.partId == partId) {
          const jumpTop = findJumpTop({ top, height }, jump.shareOfPart)

          waitingJump.current = null
          choosePart(partId, jumpTop)
          scroller.current?.scrollTo({ y: jumpTop, animated: false })
        }
      },
    )
  }

  function jumpTo(partId: string) {
    const partView = partViews.current.get(partId)

    if (partView == null || page.current == null) {
      return
    }

    partView.measureLayout(
      page.current,
      function scrollToPart(_left, top, _width, height) {
        const jumpTop = findJumpTop({ top, height }, 0)

        choosePart(partId, jumpTop)
        scroller.current?.scrollTo({
          y: jumpTop,
          animated: isMotionReduced == false,
        })
      },
    )
  }

  // Call it before the text changes its size. Without a part, it stays exactly
  // where someone reads.
  function holdPlace(partId?: string) {
    if (partId != null) {
      waitingJump.current = { partId, shareOfPart: 0 }
      return
    }

    const partPlace = partPlaces.current.get(currentPartId ?? '')

    if (currentPartId == null || partPlace == null) {
      return
    }

    const readInside = scrolledTo.current + JUMP_GAP - partPlace.top

    waitingJump.current = {
      partId: currentPartId,
      shareOfPart: readInside / partPlace.height,
    }
  }

  function followScroll({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) {
    const top = nativeEvent.contentOffset.y
    const screenHeight = nativeEvent.layoutMeasurement.height

    scrolledTo.current = top

    const isAtTheEnd =
      top > 0 && top + screenHeight >= nativeEvent.contentSize.height - 2

    let nextPartId: string | null = null
    let nearestTop = 0
    let textEnd = 0

    for (const [partId, partPlace] of partPlaces.current) {
      // At the end even a part that is too short to reach the top has its turn.
      const hasItsTurn = isAtTheEnd || partPlace.top <= top + JUMP_GAP + 1

      if (hasItsTurn && partPlace.top >= nearestTop) {
        nextPartId = partId
        nearestTop = partPlace.top
      }

      textEnd = Math.max(textEnd, partPlace.top + partPlace.height)
    }

    let nextShare = 1

    if (textEnd > screenHeight) {
      const share = top / (textEnd - screenHeight)

      nextShare = Math.min(1, Math.max(0, share))
    }

    readShare.setValue(nextShare)
    onRead?.(nextShare)

    // The text just changed its size, and the jump back is on its way.
    if (waitingJump.current != null) {
      return
    }

    const chosen = chosenPart.current

    if (chosen == null) {
      showPart(nextPartId)
      return
    }

    const distance = Math.abs(chosen.top - top)

    // Scrolling away from it means that someone reads on.
    if (distance > chosen.nearestDistance + 2) {
      chosenPart.current = null
      showPart(nextPartId)
      return
    }

    chosen.nearestDistance = Math.min(chosen.nearestDistance, distance)
  }

  function choosePart(partId: string, top: number) {
    chosenPart.current = { partId, top, nearestDistance: Infinity }
    showPart(partId)
  }

  function showPart(partId: string | null) {
    if (partId == currentPartId) {
      return
    }

    setCurrentPartId(partId)

    if (partId != null) {
      onPartChange?.(partId)
    }
  }

  return {
    scroller,
    page,
    readShare,
    currentPartId,
    keepPart,
    measureParts,
    followScroll,
    jumpTo,
    holdPlace,
  }
}

export type ReadingPlace = ReturnType<typeof useReadingPlace>

function findJumpTop({ top, height }: PartPlace, shareOfPart: number) {
  return Math.max(0, top + height * shareOfPart - JUMP_GAP)
}
