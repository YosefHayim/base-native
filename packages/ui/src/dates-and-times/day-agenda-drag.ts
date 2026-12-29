import {
  type ComponentRef,
  useCallback,
  useEffect,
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

interface TouchedHandle extends EventHandle {
  times: AgendaTimes
}

interface Hold extends TouchedHandle {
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
      isSameTimes(event, lifted.times)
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

  useEffect(
    function endInterruptedDrag() {
      if (isOver) {
        dropHold()
      }
    },
    [isOver, dropHold],
  )

  function letGo() {
    dropHold()
    setLifted(null)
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
  }

  function showLifted({ id, grip, times }: Hold, minutes: number) {
    setLifted({ id, grip, times, minutes, isOver: false })
  }

  function grab(handle: TouchedHandle, event: GestureResponderEvent) {
    letGo()
    wasDragged.current = false

    const held: Hold = {
      ...handle,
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

  function follow(event: GestureResponderEvent) {
    const held = hold.current

    if (held == null) {
      return
    }

    const movedDown = event.nativeEvent.pageY - held.startY
    const distance = Math.abs(movedDown)

    if (held.isLifted == false && held.isMouse == false) {
      if (distance > SCROLL_DISTANCE) {
        letGo()
      }

      return
    }

    if (held.isLifted == false && distance > MOUSE_LIFT_DISTANCE) {
      lift()
    }

    if (held.isLifted) {
      showLifted(held, movedDown / minuteHeight)
    }
  }

  function release(event: GestureResponderEvent) {
    const held = hold.current

    if (held == null) {
      return
    }

    letGo()

    if (held.isLifted) {
      const movedDown = event.nativeEvent.pageY - held.startY
      const { id, grip } = held

      vibrate('tick')
      onDrop({ id, grip, minutes: movedDown / minuteHeight })
      return
    }

    // A browser sends a click as well, also from a screen reader.
    if (Platform.OS != 'web') {
      onPress(held.id)
    }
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
    onResponderGrant: function stopNativeScrolling() {
      return true
    },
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

function isPageElement(node: unknown): node is PageElement {
  return typeof node == 'object' && node != null && 'addEventListener' in node
}
