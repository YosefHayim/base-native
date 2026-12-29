import {
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  startTransition,
  useEffect,
  useRef,
  useState,
} from 'react'
import type { ThemeMode } from 'touchmade/theme-toggle'
import { useWasBuiltAhead } from '@/docs/component-page/stage/use-was-built-ahead'
import { useLatePartsTogether } from '@/docs/window/late-part'

import { happenedInside } from './happened-inside'
import { loadedRowParts } from './loaded-row-parts'
import { isWholeInWindow, type RowMotion, startRowMotion } from './row-motion'
import type { RowPart, RowSide } from './row-part'
import { BUILT_WINDOW_WIDTH, FIRST_SHIFT, listFirstColumns } from './row-places'
import { type ChosenPart, RowSlot, RowSlotAgain, writeSlotId } from './row-slot'
import { shownColumns, shownParts } from './shown-parts'
import { useRowDrag } from './use-row-drag'
import words from './words.json'

interface MovingRowProps {
  side: RowSide
  themeMode: ThemeMode
  motionRef: RefObject<RowMotion | null>
  // Pressed, but its script isn't there yet.
  awaited: ChosenPart | null
  onOpen: (chosen: ChosenPart) => void
}

// Below zero a row flows to the left.
const pixelsPerSecond: Record<RowSide, number> = { day: -34, night: 25 }

const labels: Record<RowSide, string> = {
  day: words.scene.dayRow,
  night: words.scene.nightRow,
}

function listPartNames(side: RowSide, positions: readonly number[]) {
  const columns = positions.flatMap(function findColumn(position) {
    return shownColumns[side].at(position % shownColumns[side].length) ?? []
  })

  return columns.map(function readName(part) {
    return part.name
  })
}

// The next column on each side is seen some seconds from now, so its script is
// asked for already.
function loadAroundColumns(side: RowSide, awakeColumns: readonly number[]) {
  const positions = awakeColumns.flatMap(function addNeighbors(position) {
    return [position - 1, position, position + 1]
  })

  for (const name of listPartNames(side, positions)) {
    loadedRowParts.loadAhead(name)
  }
}

// The first drawing of a built page has to be the built one. A visitor who comes
// from another page gets everything that this window shows.
function useFirstColumns(side: RowSide) {
  const wasBuiltAhead = useWasBuiltAhead()
  const [firstColumns] = useState(function listOnArrival() {
    let windowWidth = BUILT_WINDOW_WIDTH

    if (wasBuiltAhead == false) {
      windowWidth = Math.max(windowWidth, window.innerWidth)
    }

    return listFirstColumns(shownColumns[side], windowWidth)
  })

  return firstColumns
}

export function MovingRow({
  side,
  themeMode,
  motionRef,
  awaited,
  onOpen,
}: MovingRowProps) {
  const [reachableIndex, setReachableIndex] = useState(0)
  const firstColumns = useFirstColumns(side)
  const [awakeColumns, setAwakeColumns] =
    useState<readonly number[]>(firstColumns)
  const roomRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const { findPressedSlot, dragHandlers } = useRowDrag(motionRef)
  const [rounds, setRounds] = useState(1)
  const columns = shownColumns[side]
  const parts = shownParts[side]

  useLatePartsTogether({
    parts: loadedRowParts,
    names: listPartNames(side, firstColumns),
  })

  function openPart(partIndex: number) {
    setReachableIndex(partIndex)
    onOpen({ side, partIndex })
  }

  function handleClick(event: MouseEvent<HTMLElement>) {
    const pressedSlot = findPressedSlot(event)

    if (pressedSlot != null) {
      openPart(Number(pressedSlot.getAttribute('data-part')))
    }
  }

  function goToPart(partIndex: number) {
    const nextIndex = (partIndex + parts.length) % parts.length
    const slot = document.getElementById(
      writeSlotId({ side, partIndex: nextIndex }),
    )

    if (slot == null) {
      return
    }

    setReachableIndex(nextIndex)
    slot.focus({ preventScroll: true })
    motionRef.current?.glideTo(slot)
  }

  // Asked from the page itself. A part can have the focus before React is awake
  // and hears of it.
  function findPartIndex(target: EventTarget) {
    return parts.findIndex(function isTarget(_part, partIndex) {
      return (
        target instanceof Element &&
        writeSlotId({ side, partIndex }) == target.id
      )
    })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (happenedInside(event) == false) {
      return
    }

    const focusedIndex = findPartIndex(event.target)

    if (focusedIndex < 0) {
      return
    }

    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault()
        goToPart(focusedIndex + 1)
        return

      case 'ArrowLeft':
        event.preventDefault()
        goToPart(focusedIndex - 1)
        return

      case 'Home':
        event.preventDefault()
        goToPart(0)
        return

      case 'End':
        event.preventDefault()
        goToPart(parts.length - 1)
        return

      case 'Enter':
      case ' ':
        event.preventDefault()
        openPart(focusedIndex)
    }
  }

  function handlePointerEnter(event: PointerEvent<HTMLElement>) {
    // A mouse over the part in the middle isn't over its row.
    if (event.pointerType == 'mouse' && event.currentTarget.matches(':hover')) {
      motionRef.current?.hold('pointed')
    }
  }

  function handlePointerLeave() {
    motionRef.current?.release('pointed')
  }

  function handleFocus(event: FocusEvent<HTMLElement>) {
    if (happenedInside(event) == false) {
      return
    }

    const focusedIndex = findPartIndex(event.target)

    if (focusedIndex >= 0) {
      setReachableIndex(focusedIndex)
    }

    if (event.target.matches(':focus-visible') == false) {
      return
    }

    motionRef.current?.hold('keyboard')

    if (isWholeInWindow(event.target) == false) {
      motionRef.current?.glideTo(event.target)
    }
  }

  function handleBlur() {
    motionRef.current?.release('keyboard')
  }

  function showPart(part: RowPart, position: number) {
    const partIndex = parts.indexOf(part)

    return (
      <RowSlot
        key={part.name}
        chosen={{ side, partIndex }}
        isAwaited={awaited?.side == side && awaited.partIndex == partIndex}
        isAwake={awakeColumns.includes(position)}
        isReachable={partIndex == reachableIndex}
        isShownFirst={firstColumns.includes(position)}
        part={part}
        themeMode={themeMode}
      />
    )
  }

  // In a very wide window all parts stand there once more, or even more often.
  function showRoundAgain(_unused: unknown, roundsBefore: number) {
    const round = roundsBefore + 1

    return columns.map(function showColumnAgain(column, position) {
      const isAwake = awakeColumns.includes(round * columns.length + position)

      return (
        <div key={`${column[0]?.name} ${round}`} data-column="">
          {column.map(function showPartAgain(part) {
            return (
              <RowSlotAgain
                key={part.name}
                chosen={{ side, partIndex: parts.indexOf(part) }}
                isAwake={isAwake}
                part={part}
                round={round}
                themeMode={themeMode}
              />
            )
          })}
        </div>
      )
    })
  }

  useEffect(
    function flow() {
      const room = roomRef.current
      const track = trackRef.current

      if (room == null || track == null) {
        return
      }

      const startedMotion = startRowMotion({
        room,
        track,
        columnsPerRound: columns.length,
        onRoundsChange: setRounds,
        pixelsPerSecond: pixelsPerSecond[side],
        // The row flows on smoothly while a part wakes up.
        onAwakeChange: function wakeColumns(nextColumns) {
          loadAroundColumns(side, nextColumns)

          startTransition(function showAwakeColumns() {
            setAwakeColumns(nextColumns)
          })
        },
      })

      motionRef.current = startedMotion

      // Sideways on a trackpad. React listens too late to keep the browser from
      // going back a page.
      function pushWithWheel(event: WheelEvent) {
        if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
          return
        }

        event.preventDefault()
        startedMotion.push(-event.deltaX)
      }

      room.addEventListener('wheel', pushWithWheel, { passive: false })

      return function stopFlowing() {
        room.removeEventListener('wheel', pushWithWheel)
        startedMotion.stop()
        motionRef.current = null
      }
    },
    [columns, motionRef, side],
  )

  return (
    // The row hears the keys and the finger for all of its parts.
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for forms
    <div
      ref={roomRef}
      aria-label={labels[side]}
      data-room={side}
      role="group"
      {...dragHandlers}
      onClick={handleClick}
      onBlur={handleBlur}
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <div
        ref={trackRef}
        data-track=""
        style={{ transform: `translate3d(${FIRST_SHIFT}px,0,0)` }}
      >
        {columns.map(function showColumn(column, position) {
          return (
            <div key={column[0]?.name} data-column="">
              {column.map(function showColumnPart(part) {
                return showPart(part, position)
              })}
            </div>
          )
        })}
        {Array.from({ length: rounds - 1 }, showRoundAgain)}
      </div>
    </div>
  )
}
