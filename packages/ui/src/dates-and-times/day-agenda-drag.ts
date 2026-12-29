import {
  type ComponentRef,
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  Platform,
  type PointerEvent,
  type View,
} from 'react-native'
import { useVibration } from '../design/design-provider'
import { keepFinger } from '../device/keep-finger'
import {
  type AgendaEvent,
  type AgendaGrip,
  type AgendaTimes,
  isSameTimes,
} from './day-agenda-places'

export interface EventHandle {
  id: string
  grip: AgendaGrip
}

export interface EventDrag extends EventHandle {
  minutes: number
}

export interface ScreenBox {
  left: number
  top: number
  width: number
  height: number
}

// A whole event in the hand of whoever wants to take it out of the day. The
// box is where it was on the screen when the finger lifted it.
export interface EventCarry {
  id: string
  phase: 'lifted' | 'moved' | 'dropped' | 'stopped'
  pageX: number
  pageY: number
  box: ScreenBox | null
}

interface TouchedHandle extends EventHandle {
  times: AgendaTimes
}

interface Hold extends TouchedHandle {
  source: unknown
  startX: number
  startY: number
  isMouse: boolean
  isLifted: boolean
  isWithGrid: boolean
  liftTimer?: ReturnType<typeof setTimeout>
}

interface LiftedEvent extends EventDrag {
  times: AgendaTimes
  isOver: boolean
}

interface AgendaDragOptions {
  events: readonly AgendaEvent[]
  minuteHeight: number
  canLift: boolean
  onDrop: (drag: EventDrag) => void
  onPress: (id: string) => void
  // Whoever carries whole events also decides about their times meanwhile.
  onCarry?: ((carry: EventCarry) => void) | undefined
}

interface ScreenPart {
  getBoundingClientRect: () => ScreenBox
}

// The little of a browser element that a phone's type list leaves out.
interface StoppableEvent {
  preventDefault: () => void
}

interface PageElement {
  addEventListener: (
    name: string,
    listener: (event: StoppableEvent) => void,
    options: { passive: boolean },
  ) => void
  removeEventListener: (
    name: string,
    listener: (event: StoppableEvent) => void,
  ) => void
}

const LIFT_MILLISECONDS = 240
const MOUSE_LIFT_DISTANCE = 3
const SCROLL_DISTANCE = 8

// A mouse lifts an event at once. A finger holds it for a moment first, because
// a quick move of the finger scrolls the page.
export function useAgendaDrag({
  events,
  minuteHeight,
  canLift,
  onDrop,
  onPress,
  onCarry,
}: AgendaDragOptions) {
  const vibrate = useVibration()
  const gridRef = useRef<ComponentRef<typeof View>>(null)
  const hold = useRef<Hold>(null)
  const isMousePress = useRef(false)
  const wasDragged = useRef(false)
  const [lifted, setLifted] = useState<LiftedEvent | null>(null)

  // The app may change or remove an event while a finger holds it. Then the
  // drag is over, and the event shows what the app says.
  const isStillTheSame = events.some(function isLiftedEvent(event) {
    return (
      lifted != null &&
      event.id == lifted.id &&
      (isCarriedAway(lifted.grip) || isSameTimes(event, lifted.times))
    )
  })
  const isInterrupted = canLift == false || isStillTheSame == false

  if (lifted != null && lifted.isOver == false && isInterrupted) {
    setLifted({ ...lifted, isOver: true })
  }

  const isOver = lifted?.isOver == true

  const dropHold = useCallback(function dropHold() {
    if (hold.current?.isLifted) {
      wasDragged.current = true
    }

    clearTimeout(hold.current?.liftTimer)
    hold.current = null
  }, [])

  const stopCarrying = useEffectEvent(function stopCarrying() {
    const held = hold.current

    if (held?.isLifted && isCarriedAway(held.grip)) {
      onCarry?.({
        id: held.id,
        phase: 'stopped',
        pageX: 0,
        pageY: 0,
        box: null,
      })
    }
  })

  useEffect(
    function endInterruptedDrag() {
      if (isOver) {
        stopCarrying()
        dropHold()
      }
    },
    [isOver, dropHold],
  )

  function isCarriedAway(grip: AgendaGrip) {
    return onCarry != null && grip == 'all'
  }

  function putDown() {
    dropHold()
    setLifted(null)
  }

  function letGo() {
    const held = hold.current

    putDown()

    if (held?.isLifted && isCarriedAway(held.grip)) {
      onCarry?.({
        id: held.id,
        phase: 'stopped',
        pageX: 0,
        pageY: 0,
        box: null,
      })
    }
  }

  useEffect(function keepPageStillWhileDragging() {
    const grid: unknown = gridRef.current

    if (Platform.OS != 'web' || isPageElement(grid) == false) {
      return
    }

    const element = grid

    function stopScrolling(event: StoppableEvent) {
      if (hold.current?.isLifted) {
        event.preventDefault()
      }
    }

    element.addEventListener('touchmove', stopScrolling, { passive: false })

    return function letPageScroll() {
      element.removeEventListener('touchmove', stopScrolling)
    }
  }, [])

  useEffect(function forgetHoldWhenGone() {
    return function stopTimer() {
      clearTimeout(hold.current?.liftTimer)
    }
  }, [])

  function lift() {
    const held = hold.current

    if (held == null || canLift == false) {
      return
    }

    held.isLifted = true
    vibrate('tick')
    showLifted(held, 0)

    if (isCarriedAway(held.grip)) {
      onCarry?.({
        id: held.id,
        phase: 'lifted',
        pageX: held.startX,
        pageY: held.startY,
        box: readScreenBox(held.source),
      })
    }
  }

  function showLifted({ id, grip, times }: Hold, minutes: number) {
    setLifted({ id, grip, times, minutes, isOver: false })
  }

  function grab(handle: TouchedHandle, event: GestureResponderEvent) {
    letGo()
    wasDragged.current = false

    const held: Hold = {
      ...handle,
      source: event.currentTarget,
      startX: event.nativeEvent.pageX,
      startY: event.nativeEvent.pageY,
      isMouse: isMousePress.current,
      isLifted: false,
      isWithGrid: false,
    }

    if (held.isMouse == false) {
      held.liftTimer = setTimeout(lift, LIFT_MILLISECONDS)
    }

    hold.current = held
  }

  // An event that may leave the day can also start its way sideways.
  function readDistance(
    { grip, startX, startY }: Hold,
    { nativeEvent }: GestureResponderEvent,
  ) {
    const movedDown = nativeEvent.pageY - startY

    if (isCarriedAway(grip)) {
      return Math.hypot(nativeEvent.pageX - startX, movedDown)
    }

    return Math.abs(movedDown)
  }

  function follow(event: GestureResponderEvent) {
    const held = hold.current

    if (held == null) {
      return
    }

    const movedDown = event.nativeEvent.pageY - held.startY
    const distance = readDistance(held, event)

    if (held.isLifted == false && held.isMouse == false) {
      if (distance > SCROLL_DISTANCE) {
        letGo()
      }

      return
    }

    if (held.isLifted == false && distance > MOUSE_LIFT_DISTANCE) {
      lift()
    }

    if (held.isLifted && isCarriedAway(held.grip)) {
      const { pageX, pageY } = event.nativeEvent

      onCarry?.({ id: held.id, phase: 'moved', pageX, pageY, box: null })
      return
    }

    if (held.isLifted) {
      showLifted(held, movedDown / minuteHeight)
    }
  }

  function release(event: GestureResponderEvent) {
    const held = hold.current

    forgetDragSoon()

    if (held == null) {
      return
    }

    putDown()

    if (held.isLifted) {
      const { pageX, pageY } = event.nativeEvent
      const movedDown = pageY - held.startY
      const { id, grip } = held

      vibrate('tick')

      if (isCarriedAway(grip)) {
        onCarry?.({ id, phase: 'dropped', pageX, pageY, box: null })
        return
      }

      onDrop({ id, grip, minutes: movedDown / minuteHeight })
      return
    }

    // A browser sends a click as well, also from a screen reader.
    if (Platform.OS != 'web') {
      onPress(held.id)
    }
  }

  // A browser sends the click of a drag right after the release, or not at all.
  // Any later click is a press.
  function forgetDragSoon() {
    setTimeout(function forgetDrag() {
      wasDragged.current = false
    }, 0)
  }

  function handleWebClick(id: string) {
    const isEndOfDrag = wasDragged.current

    wasDragged.current = false

    if (isEndOfDrag == false) {
      onPress(id)
    }
  }

  function rememberPointer(event: PointerEvent) {
    isMousePress.current = event.nativeEvent.pointerType == 'mouse'
  }

  function describeTouches(event: AgendaEvent, grip: AgendaGrip) {
    const times = { from: event.from, to: event.to }

    return {
      onStartShouldSetResponder: takeTouch,
      onResponderGrant: function grabEvent(touch: GestureResponderEvent) {
        grab({ id: event.id, grip, times }, touch)
      },
      onResponderMove: follow,
      onResponderRelease: release,
      onResponderTerminate: function loseTouch() {
        if (hold.current?.isWithGrid != true) {
          letGo()
        }
      },
      onResponderTerminationRequest: function mayLoseTouch() {
        return hold.current?.isLifted != true || hold.current.isWithGrid == true
      },
    }
  }

  // A phone decides at the start of a touch whether a list may scroll. So the
  // lifted event goes over to the grid, which starts again and says no.
  const gridTouches = {
    onMoveShouldSetResponderCapture: function takeLiftedEvent() {
      const held = hold.current

      if (Platform.OS == 'web' || held?.isLifted != true) {
        return false
      }

      held.isWithGrid = true

      return true
    },
    onResponderGrant: keepFinger,
    onResponderMove: follow,
    onResponderRelease: release,
    onResponderTerminate: letGo,
    onResponderTerminationRequest: keepTouch,
    onPointerDown: rememberPointer,
  }

  return {
    drag: pickLiveDrag(lifted),
    gridRef,
    gridTouches,
    describeTouches,
    handleWebClick,
    letGo,
  }
}

function pickLiveDrag(lifted: LiftedEvent | null) {
  if (lifted?.isOver) {
    return null
  }

  return lifted
}

function takeTouch() {
  return true
}

function keepTouch() {
  return false
}

function readScreenBox(node: unknown): ScreenBox | null {
  if (isScreenPart(node)) {
    const { left, top, width, height } = node.getBoundingClientRect()

    return { left, top, width, height }
  }

  return null
}

function isScreenPart(node: unknown): node is ScreenPart {
  return (
    typeof node == 'object' && node != null && 'getBoundingClientRect' in node
  )
}

function isPageElement(node: unknown): node is PageElement {
  return typeof node == 'object' && node != null && 'addEventListener' in node
}
