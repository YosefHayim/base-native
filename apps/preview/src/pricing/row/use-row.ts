import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { flushSync } from 'react-dom'

import { SCROLLER_ID } from '@/docs/component-page/section-glide'

import { rowPlaces } from '@/pricing/booking-app/screens'
import { type RowMotion, startRowMotion } from './motion'
import {
  findNextScreen,
  findWay,
  listShownPlaces,
  pickShownPlaces,
  readRowPlace,
  type ShownPlaces,
} from './places'

// Why the row stands still at the moment.
type Pause = 'hover' | 'keyboard' | 'open' | 'out of sight' | 'color' | 'button'

interface Drag {
  startX: number
  startPlace: number
  hasMoved: boolean
  lastX: number
  lastTime: number
  // Phones per millisecond.
  speed: number
}

const FIRST_SHOWN: ShownPlaces = { first: 0, count: 8 }
const LOOK_MILLISECONDS = 400
const DRAG_START_PIXELS = 6
const LONGEST_REST_MILLISECONDS = 90
const LESS_MOTION = '(prefers-reduced-motion: reduce)'
const ROW_KEYS = ['ArrowLeft', 'ArrowRight', 'Enter', ' ']

export const NEXT_SCREEN_ID = 'pricing-next-screen'

export function useRow() {
  const rowElement = useRef<HTMLDivElement>(null)
  const trackElement = useRef<HTMLDivElement>(null)
  const motion = useRef<RowMotion | null>(null)
  const pauses = useRef(new Set<Pause>())
  const drag = useRef<Drag | null>(null)
  const wasDragged = useRef(false)

  const [shown, setShown] = useState(FIRST_SHOWN)
  const [openPlace, setOpenPlace] = useState<number | null>(null)
  // The phone that Enter would open.
  const [keyboardPlace, setKeyboardPlace] = useState<number | null>(null)
  const [isStopped, setIsStopped] = useState(false)

  const measureRow = useCallback(function measureRow() {
    const row = rowElement.current
    const track = trackElement.current

    if (row == null || track == null) {
      return { placeWidth: 1, placesInWindow: 1, direction: 1 as const }
    }

    const placeWidth = track.offsetWidth
    const placesInWindow = row.clientWidth / placeWidth

    if (getComputedStyle(row).direction == 'rtl') {
      return { placeWidth, placesInWindow, direction: -1 as const }
    }

    return { placeWidth, placesInWindow, direction: 1 as const }
  }, [])

  const updateShown = useCallback(
    function updateShown() {
      if (motion.current == null) {
        return
      }

      const { placesInWindow } = measureRow()
      const next = pickShownPlaces(motion.current.readPlace(), placesInWindow)

      setShown(function keepWhenSame(current) {
        if (current.first == next.first && current.count == next.count) {
          return current
        }

        return next
      })
    },
    [measureRow],
  )

  const readRestingSpeed = useCallback(function readRestingSpeed() {
    if (pauses.current.size > 0 || window.matchMedia(LESS_MOTION).matches) {
      return 0
    }

    return 1
  }, [])

  const settle = useCallback(
    function settle() {
      // The row is on its way to the chosen phone and must get there.
      if (pauses.current.has('open') || pauses.current.has('keyboard')) {
        return
      }

      motion.current?.easeToSpeed(readRestingSpeed())
    },
    [readRestingSpeed],
  )

  const pause = useCallback(
    function pause(reason: Pause) {
      pauses.current.add(reason)

      // The old and the new color must lie on each other exactly.
      if (reason == 'color') {
        motion.current?.throwWithSpeed(0, 0)

        return
      }

      settle()
    },
    [settle],
  )

  const goOn = useCallback(
    function goOn(reason: Pause) {
      pauses.current.delete(reason)
      settle()
    },
    [settle],
  )

  const centerPlace = useCallback(
    function centerPlace(place: number) {
      const { placesInWindow } = measureRow()
      const isInstant = window.matchMedia(LESS_MOTION).matches

      motion.current?.glideTo(place + 0.5 - placesInWindow / 2, isInstant)
    },
    [measureRow],
  )

  useEffect(
    function startRow() {
      const track = trackElement.current
      const row = rowElement.current

      if (track == null || row == null) {
        return
      }

      // The style sheet has put the row in its first place already.
      const { placeWidth, direction } = measureRow()
      const { transform } = getComputedStyle(track)
      const startPlace =
        (new DOMMatrix(transform).e / placeWidth) * direction * -1

      motion.current = startRowMotion({
        track,
        startPlace,
        direction,
        onMove: updateShown,
      })

      updateShown()
      motion.current.easeToSpeed(readRestingSpeed())

      const lookTimer = setInterval(function look() {
        startNextLap()
        updateShown()
      }, LOOK_MILLISECONDS)

      const sightObserver = new IntersectionObserver(function noticeSight([
        sight,
      ]) {
        if (sight?.isIntersecting) {
          goOn('out of sight')

          return
        }

        pause('out of sight')
      })

      sightObserver.observe(row)

      // The same phones stand one lap back, so nobody sees the step.
      function startNextLap() {
        const place = motion.current?.readPlace() ?? 0

        if (pauses.current.size > 0 || Math.abs(place) < rowPlaces.length) {
          return
        }

        const lap = Math.sign(place) * rowPlaces.length

        flushSync(function moveShownPlaces() {
          setShown(function stepBack({ first, count }) {
            return { first: first - lap, count }
          })
        })

        motion.current?.putAt(place - lap)
      }

      return function endRow() {
        clearInterval(lookTimer)
        sightObserver.disconnect()
        motion.current?.end()
        motion.current = null
      }
    },
    [goOn, measureRow, pause, readRestingSpeed, updateShown],
  )

  // Two fingers on a trackpad push the row sideways.
  useEffect(
    function followWheel() {
      const row = rowElement.current

      function pushRow(event: WheelEvent) {
        if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
          return
        }

        event.preventDefault()

        if (motion.current == null || pauses.current.has('open')) {
          return
        }

        const { placeWidth, direction } = measureRow()
        const moved = (event.deltaX / placeWidth) * direction

        motion.current.putAt(motion.current.readPlace() + moved)
        updateShown()
      }

      row?.addEventListener('wheel', pushRow, { passive: false })

      return function stopFollowing() {
        row?.removeEventListener('wheel', pushRow)
      }
    },
    [measureRow, updateShown],
  )

  const open = useCallback(function open(place: number) {
    if (readRowPlace(place).kind == 'side') {
      return
    }

    document
      .getElementById(SCROLLER_ID)
      ?.scrollTo({ top: 0, behavior: 'smooth' })

    pauses.current.add('open')
    setOpenPlace(place)
  }, [])

  const close = useCallback(
    function close() {
      setOpenPlace(null)
      goOn('open')
      rowElement.current?.focus({ preventScroll: true })
    },
    [goOn],
  )

  const walk = useCallback(function walk(way: 1 | -1) {
    setOpenPlace(function findNext(place) {
      if (place == null) {
        return null
      }

      return findNextScreen(place, way)
    })
  }, [])

  const isOpen = openPlace != null

  useEffect(
    function followOpenPhone() {
      if (openPlace == null) {
        return
      }

      centerPlace(openPlace)

      // "Continue" inside a phone opens the next one, and the phone that had the
      // keyboard can't be used anymore.
      const focusedElement = document.activeElement

      if (focusedElement?.closest('[data-phone] [inert]') != null) {
        document
          .querySelector<HTMLElement>(`[data-place="${openPlace}"]`)
          ?.focus({ preventScroll: true })
      }
    },
    [centerPlace, openPlace],
  )

  useEffect(
    function answerKeysWhileOpen() {
      if (isOpen == false) {
        return
      }

      document.getElementById(NEXT_SCREEN_ID)?.focus({ preventScroll: true })

      function answerKey(event: globalThis.KeyboardEvent) {
        if (event.key == 'Escape') {
          close()
        }

        const pressedElement = event.target as HTMLElement

        // Inside a phone the arrows belong to its own fields and choices.
        if (pressedElement.closest('[data-phone]') != null) {
          return
        }

        const way = findWay(event.key, measureRow().direction)

        if (way != null) {
          walk(way)
        }
      }

      window.addEventListener('keydown', answerKey)

      return function stopAnswering() {
        window.removeEventListener('keydown', answerKey)
      }
    },
    [close, isOpen, measureRow, walk],
  )

  function toggleRow() {
    setIsStopped(isStopped == false)

    if (isStopped) {
      goOn('button')

      return
    }

    pause('button')
  }

  function findMiddlePlace() {
    const { placesInWindow } = measureRow()
    const place = motion.current?.readPlace() ?? 0

    return Math.round(place + placesInWindow / 2 - 0.5)
  }

  const rowEvents = {
    onPointerEnter({ pointerType }: PointerEvent) {
      if (pointerType == 'mouse') {
        pause('hover')
      }
    },

    onPointerLeave() {
      goOn('hover')
    },

    onPointerDown(event: PointerEvent) {
      wasDragged.current = false

      if (isOpen || motion.current == null || event.button != 0) {
        return
      }

      drag.current = {
        startX: event.clientX,
        startPlace: motion.current.readPlace(),
        hasMoved: false,
        lastX: event.clientX,
        lastTime: event.timeStamp,
        speed: 0,
      }
    },

    onPointerMove(event: PointerEvent<HTMLElement>) {
      const held = drag.current

      if (held == null || motion.current == null) {
        return
      }

      const movedPixels = event.clientX - held.startX

      if (held.hasMoved == false && Math.abs(movedPixels) < DRAG_START_PIXELS) {
        return
      }

      if (held.hasMoved == false) {
        held.hasMoved = true
        held.startPlace = motion.current.readPlace()
        held.startX = event.clientX
        wasDragged.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
        motion.current.throwWithSpeed(0, 0)
      }

      const { placeWidth, direction } = measureRow()
      const elapsed = Math.max(1, event.timeStamp - held.lastTime)
      const stepPixels = event.clientX - held.lastX

      held.speed = (-stepPixels / placeWidth / elapsed) * direction
      held.lastX = event.clientX
      held.lastTime = event.timeStamp

      const movedPlaces =
        ((event.clientX - held.startX) / placeWidth) * direction

      motion.current.putAt(held.startPlace - movedPlaces)
      updateShown()
    },

    onPointerUp(event: PointerEvent) {
      letGo(event)
    },

    onPointerCancel(event: PointerEvent) {
      letGo(event)
    },

    onFocus(event: { target: EventTarget & Element }) {
      if (event.target.matches(':focus-visible') && isOpen == false) {
        pause('keyboard')
        focusOn(findMiddlePlace())
      }
    },

    onBlur() {
      setKeyboardPlace(null)
      goOn('keyboard')
    },

    onKeyDown(event: KeyboardEvent) {
      if (isOpen || ROW_KEYS.includes(event.key) == false) {
        return
      }

      event.preventDefault()
      pause('keyboard')

      if (keyboardPlace == null) {
        focusOn(findMiddlePlace())

        return
      }

      const way = findWay(event.key, measureRow().direction)

      if (way != null) {
        focusOn(findNextScreen(keyboardPlace, way))

        return
      }

      open(keyboardPlace)
    },
  }

  function focusOn(place: number) {
    let screenPlace = place

    if (readRowPlace(place).kind == 'side') {
      screenPlace = place + 1
    }

    setKeyboardPlace(screenPlace)
    centerPlace(screenPlace)
  }

  function letGo(event: PointerEvent) {
    const held = drag.current

    drag.current = null

    if (held?.hasMoved != true) {
      return
    }

    let speed = held.speed

    // A finger that stopped before it let go doesn't throw the row.
    if (event.timeStamp - held.lastTime > LONGEST_REST_MILLISECONDS) {
      speed = 0
    }

    motion.current?.throwWithSpeed(speed, readRestingSpeed())
  }

  // A press on a phone takes it out of the row, a press beside it puts it back.
  function handleStageClick(event: MouseEvent) {
    const pressed = event.target as HTMLElement

    if (wasDragged.current) {
      wasDragged.current = false

      return
    }

    if (isOpen) {
      const isInUse = pressed.closest(
        '[data-place][data-open=true], #pricing-walk',
      )

      if (isInUse == null) {
        close()
      }

      return
    }

    const place = pressed.closest('[data-place]')?.getAttribute('data-place')

    if (place != null && pressed.closest('[data-phone]') != null) {
      open(Number(place))
    }
  }

  return {
    rowElement,
    trackElement,
    rowEvents,
    handleStageClick,
    shownPlaces: listShownPlaces(shown),
    openPlace,
    keyboardPlace,
    walk,
    close,
    pause,
    goOn,
    isStopped,
    toggleRow,
  }
}
