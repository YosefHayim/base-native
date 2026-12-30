import { useRouter } from 'expo-router'
import {
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { createPartCarrier, type PartCarrier } from './carry-part'
import { followLeaving } from './follow-leaving'
import { loadedRowParts } from './loaded-row-parts'
import { followQuestion } from './question-in-front'
import type { RowMotion } from './row-motion'
import type { RowSide } from './row-part'
import type { RowPartName } from './row-part-loaders'
import { type ChosenPart, writeSlotId } from './row-slot'
import { shownParts } from './shown-parts'

export type RowMotions = Record<RowSide, RefObject<RowMotion | null>>

// Which part stands in the middle, and its way there and back.
export function useForward(motions: RowMotions) {
  const [chosen, setChosen] = useState<ChosenPart | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [awaited, setAwaited] = useState<ChosenPart | null>(null)
  const router = useRouter()
  const middleRef = useRef<HTMLDivElement>(null)
  const wayBackRef = useRef<HTMLDivElement>(null)
  const partCarrierRef = useRef<PartCarrier | null>(null)
  const forwardSlotRef = useRef<HTMLElement | null>(null)
  const wasOpenedWithKeyRef = useRef(false)
  const awaitedPartRef = useRef<ChosenPart | null>(null)

  // The stage is only there once the page is open in a browser.
  function preparePartCarrier() {
    if (
      partCarrierRef.current != null ||
      middleRef.current == null ||
      wayBackRef.current == null
    ) {
      return
    }

    partCarrierRef.current = createPartCarrier({
      middle: middleRef.current,
      wayBack: wayBackRef.current,
    })
  }

  // The rows flow on when the last part is back in its place.
  function putBack() {
    const slot = forwardSlotRef.current

    if (slot == null) {
      return
    }

    forwardSlotRef.current = null
    partCarrierRef.current?.putBack(slot, function flowAgain() {
      motions.day.current?.letRest(slot)
      motions.night.current?.letRest(slot)

      if (forwardSlotRef.current == null) {
        motions.day.current?.release('forward')
        motions.night.current?.release('forward')
      }
    })
  }

  // A part is a script of its own. Pressed before the script is there, the part
  // comes forward as soon as it can be used.
  async function open(nextChosen: ChosenPart) {
    const part = shownParts[nextChosen.side][nextChosen.partIndex]

    if (part == null) {
      return
    }

    awaitedPartRef.current = nextChosen

    const isStageThere = middleRef.current != null

    if (isStageThere && loadedRowParts.find(part.name) != null) {
      setAwaited(null)
      bringForward(nextChosen)

      return
    }

    setAwaited(nextChosen)

    // The stage comes right after the page is awake, see openAwaited.
    if (isStageThere == false) {
      return
    }

    const isLoaded = await loadPart(part.name)

    // Somebody pressed another part in the meantime, or left.
    if (awaitedPartRef.current != nextChosen) {
      return
    }

    setAwaited(null)

    if (isLoaded) {
      bringForward(nextChosen)

      return
    }

    router.push(part.href)
  }

  function openAwaited() {
    if (awaitedPartRef.current != null) {
      open(awaitedPartRef.current)
    }
  }

  const stopWaiting = useCallback(function stopWaiting() {
    awaitedPartRef.current = null
    setAwaited(null)
  }, [])

  function bringForward(nextChosen: ChosenPart) {
    const slot = document.getElementById(writeSlotId(nextChosen))

    if (slot == null || slot == forwardSlotRef.current) {
      return
    }

    preparePartCarrier()

    if (partCarrierRef.current == null) {
      return
    }

    // While a part is in the middle, the next one is reached from there.
    if (forwardSlotRef.current == null) {
      wasOpenedWithKeyRef.current = slot.matches(':focus-visible')
    }

    motions.day.current?.hold('forward')
    motions.night.current?.hold('forward')

    // The row is covered now and never hears that the mouse has left it.
    motions[nextChosen.side].current?.release('pointed')

    putBack()

    forwardSlotRef.current = slot
    motions[nextChosen.side].current?.keepAwake(slot)
    partCarrierRef.current?.bringForward(slot)
    setChosen(nextChosen)
    setIsOpen(true)
  }

  function close() {
    stopWaiting()

    if (chosen == null) {
      return
    }

    putBack()
    setIsOpen(false)
  }

  function step(steps: number) {
    if (chosen == null) {
      return
    }

    const partCount = shownParts[chosen.side].length
    const partIndex = (chosen.partIndex + steps + partCount) % partCount

    const nextChosen = { side: chosen.side, partIndex }
    const nextSlot = document.getElementById(writeSlotId(nextChosen))

    // The row is covered now, so nobody sees it jump.
    if (nextSlot != null) {
      motions[chosen.side].current?.show(nextSlot)
    }

    open(nextChosen)
  }

  // In the middle, only the cross and Escape take a press back.
  useEffect(
    function noticeLeaving() {
      if (awaited == null || isOpen) {
        return
      }

      const slot = document.getElementById(writeSlotId(awaited))

      if (slot == null) {
        return
      }

      return followLeaving(slot, stopWaiting)
    },
    [awaited, isOpen, stopWaiting],
  )

  useEffect(
    function followWindowSize() {
      if (isOpen == false) {
        return
      }

      function fitWindow() {
        if (forwardSlotRef.current != null) {
          partCarrierRef.current?.fitWindow(forwardSlotRef.current)
        }
      }

      const stopFollowingQuestion = followQuestion(fitWindow)

      window.addEventListener('resize', fitWindow)

      return function stopFollowing() {
        stopFollowingQuestion()
        window.removeEventListener('resize', fitWindow)
      }
    },
    [isOpen],
  )

  // React only finds the parts in their own places.
  useLayoutEffect(function returnPartsWhenThePageGoes() {
    return function returnParts() {
      awaitedPartRef.current = null
      partCarrierRef.current?.putAllBackAtOnce()
      partCarrierRef.current = null
    }
  }, [])

  useEffect(
    function returnFocus() {
      if (isOpen || chosen == null) {
        return
      }

      // The page behind can be used again only after this drawing.
      document.getElementById(writeSlotId(chosen))?.focus({
        preventScroll: true,
        focusVisible: wasOpenedWithKeyRef.current,
      })

      // Escape makes the browser think of a keyboard. Somebody who pressed the
      // part with a mouse wants to see the row flow on.
      if (wasOpenedWithKeyRef.current == false) {
        motions[chosen.side].current?.release('keyboard')
      }
    },
    [chosen, isOpen, motions],
  )

  return {
    chosen,
    isOpen,
    awaited,
    open,
    openAwaited,
    close,
    step,
    middleRef,
    wayBackRef,
  }
}

// A part that was lost before is asked for again.
async function loadPart(name: RowPartName) {
  loadedRowParts.forgetLost()

  try {
    await loadedRowParts.load(name)

    return true
  } catch (error) {
    console.error({ error })

    return false
  }
}
