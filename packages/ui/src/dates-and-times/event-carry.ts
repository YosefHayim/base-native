import {
  type ComponentRef,
  type RefObject,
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

// A whole bar goes along with the finger, or only its end.
export type CarryGrip = 'all' | 'end'

export interface CarryHandle {
  id: string
  grip: CarryGrip
}

export interface Carry extends CarryHandle {
  moveX: number
  moveY: number
}

interface PagePoint {
  pageX: number
  pageY: number
}

interface Hold extends CarryHandle {
  start: PagePoint
  last: PagePoint
  startOffset: number
  isMouse: boolean
  isLifted: boolean
  isWithArea: boolean
  liftTimer?: ReturnType<typeof setTimeout>
  // Where the visible part begins and ends on the screen, once it is measured.
  visiblePart?: VisiblePart
}

interface VisiblePart {
  from: number
  to: number
}

// The list the bars lie in. It scrolls on when a bar reaches its edge.
export interface CarryScroller {
  axis: 'x' | 'y'
  windowRef: RefObject<ComponentRef<typeof View> | null>
  offsetRef: RefObject<number>
  // Goes to an offset, and gives back the one it really reached.
  scrollTo: (offset: number) => number
}

interface CarryOptions {
  canCarry: boolean
  scroller?: CarryScroller
  // Bars that move sideways in whole steps are drawn again once per step.
  stepWidth?: number
  onDrop: (carry: Carry) => void
  onPress: (id: string) => void
  // An iPhone scrolls the page around the bars along with the finger. Only the
  // app can stop that page.
  onLiftedChange: ((lifted: boolean) => void) | undefined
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
const EDGE_DISTANCE = 40
const FASTEST_SCROLL = 9

// A mouse lifts a bar at once. A finger holds it for a moment first, because a
// quick move of the finger scrolls.
export function useCarry({
  canCarry,
  scroller,
  stepWidth,
  onDrop,
  onPress,
  onLiftedChange,
}: CarryOptions) {
  const vibrate = useVibration()
  const areaRef = useRef<ComponentRef<typeof View>>(null)
  const hold = useRef<Hold>(null)
  const isMousePress = useRef(false)
  const wasCarried = useRef(false)
  const edgeFrame = useRef<ReturnType<typeof requestAnimationFrame>>(null)
  const [carry, setCarry] = useState<Carry | null>(null)
  const isLifted = carry != null

  const tellApp = useEffectEvent(function tellApp(lifted: boolean) {
    onLiftedChange?.(lifted)
  })

  // Also tells the end when the bars leave the screen, or the page around them
  // would stay locked.
  useEffect(
    function tellAboutLift() {
      if (isLifted == false) {
        return
      }

      tellApp(true)

      return function tellAboutEnd() {
        tellApp(false)
      }
    },
    [isLifted],
  )

  const stopEdgeScroll = useCallback(function stopEdgeScroll() {
    if (edgeFrame.current != null) {
      cancelAnimationFrame(edgeFrame.current)
      edgeFrame.current = null
    }
  }, [])

  const letGo = useCallback(
    function letGo() {
      // A browser may send a click right after the release. That one is no press.
      if (hold.current?.isLifted) {
        wasCarried.current = true
        setTimeout(function forgetCarry() {
          wasCarried.current = false
        }, 0)
      }

      clearTimeout(hold.current?.liftTimer)
      hold.current = null
      stopEdgeScroll()
      setCarry(null)
    },
    [stopEdgeScroll],
  )

  useEffect(function keepPageStillWhileCarrying() {
    const area: unknown = areaRef.current

    if (Platform.OS != 'web' || isPageElement(area) == false) {
      return
    }

    const element = area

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

  useEffect(
    function forgetHoldWhenGone() {
      return function stopTimers() {
        clearTimeout(hold.current?.liftTimer)
        stopEdgeScroll()
      }
    },
    [stopEdgeScroll],
  )

  function readCarry({ id, grip, start, last, startOffset }: Hold): Carry {
    const moveX = last.pageX - start.pageX
    const moveY = last.pageY - start.pageY

    if (scroller == null) {
      return { id, grip, moveX, moveY }
    }

    const scrolled = scroller.offsetRef.current - startOffset

    if (scroller.axis == 'x') {
      return { id, grip, moveX: moveX + scrolled, moveY }
    }

    return { id, grip, moveX, moveY: moveY + scrolled }
  }

  function showCarry(held: Hold) {
    const nextCarry = readCarry(held)

    setCarry(function keepUntilNextStep(shownCarry) {
      if (shownCarry == null || stepWidth == null) {
        return nextCarry
      }

      const shownStep = Math.round(shownCarry.moveX / stepWidth)
      const nextStep = Math.round(nextCarry.moveX / stepWidth)

      if (shownStep == nextStep) {
        return shownCarry
      }

      return nextCarry
    })
  }

  function lift() {
    const held = hold.current

    if (held == null || canCarry == false) {
      return
    }

    held.isLifted = true
    showCarry(held)

    if (held.isMouse == false) {
      vibrate('tick')
    }

    scroller?.windowRef.current?.measureInWindow(
      function rememberVisiblePart(left, top, width, height) {
        held.visiblePart = { from: top, to: top + height }

        if (scroller.axis == 'x') {
          held.visiblePart = { from: left, to: left + width }
        }
      },
    )
  }

  function grab(handle: CarryHandle, event: GestureResponderEvent) {
    letGo()
    wasCarried.current = false

    const point = readPoint(event)
    const held: Hold = {
      ...handle,
      start: point,
      last: point,
      startOffset: scroller?.offsetRef.current ?? 0,
      isMouse: isMousePress.current,
      isLifted: false,
      isWithArea: false,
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

    held.last = readPoint(event)

    const distance = Math.hypot(
      held.last.pageX - held.start.pageX,
      held.last.pageY - held.start.pageY,
    )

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
      showCarry(held)
      scrollAtEdge()
    }
  }

  // Runs on while the finger rests at the edge.
  function scrollAtEdge() {
    const held = hold.current

    stopEdgeScroll()

    if (held == null || scroller == null) {
      return
    }

    const speed = readEdgeSpeed(held)

    if (speed == 0) {
      return
    }

    edgeFrame.current = requestAnimationFrame(function scrollOn() {
      const offset = scroller.offsetRef.current
      const reached = scroller.scrollTo(offset + speed)

      if (reached == offset) {
        return
      }

      showCarry(held)
      scrollAtEdge()
    })
  }

  function readEdgeSpeed({ last, visiblePart }: Hold): number {
    if (visiblePart == null) {
      return 0
    }

    let place = last.pageY - readPageOffset('scrollY')

    if (scroller?.axis == 'x') {
      place = last.pageX - readPageOffset('scrollX')
    }

    const beyondStart = visiblePart.from + EDGE_DISTANCE - place
    const beyondEnd = place - (visiblePart.to - EDGE_DISTANCE)

    if (beyondStart > 0) {
      return -pickSpeed(beyondStart)
    }

    if (beyondEnd > 0) {
      return pickSpeed(beyondEnd)
    }

    return 0
  }

  function release(event: GestureResponderEvent) {
    const held = hold.current

    if (held == null) {
      return
    }

    held.last = readPoint(event)

    const lastCarry = readCarry(held)

    letGo()

    if (held.isLifted) {
      onDrop(lastCarry)
      return
    }

    // A browser sends a click as well, also from a screen reader.
    if (Platform.OS != 'web') {
      onPress(held.id)
    }
  }

  function handleWebClick(id: string) {
    const isEndOfCarry = wasCarried.current

    wasCarried.current = false

    if (isEndOfCarry == false) {
      onPress(id)
    }
  }

  function rememberPointer(event: PointerEvent) {
    isMousePress.current = event.nativeEvent.pointerType == 'mouse'
  }

  function describeTouches(handle: CarryHandle) {
    return {
      onStartShouldSetResponder: takeTouch,
      onResponderGrant: function grabBar(event: GestureResponderEvent) {
        grab(handle, event)
      },
      onResponderMove: follow,
      onResponderRelease: release,
      onResponderTerminate: function loseTouch() {
        if (hold.current?.isWithArea != true) {
          letGo()
        }
      },
      onResponderTerminationRequest: function mayLoseTouch() {
        return hold.current?.isLifted != true || hold.current.isWithArea == true
      },
    }
  }

  // A phone decides at the start of a touch whether a list may scroll. So the
  // lifted bar goes over to the area, which starts again and says no. The area
  // also stays when the bar itself is drawn somewhere else.
  const areaTouches = {
    onMoveShouldSetResponderCapture: function takeLiftedBar() {
      const held = hold.current

      if (held?.isLifted != true) {
        return false
      }

      held.isWithArea = true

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
    carry,
    areaRef,
    areaTouches,
    describeTouches,
    handleWebClick,
    letGo,
  }
}

export type CarryTouches = ReturnType<
  ReturnType<typeof useCarry>['describeTouches']
>

function readPoint({ nativeEvent }: GestureResponderEvent): PagePoint {
  return { pageX: nativeEvent.pageX, pageY: nativeEvent.pageY }
}

// A browser counts a touch from the top of the page, a phone from the screen.
function readPageOffset(name: 'scrollX' | 'scrollY'): number {
  const page: Record<string, unknown> = globalThis
  const offset = page[name]

  if (typeof offset == 'number') {
    return offset
  }

  return 0
}

function pickSpeed(distance: number): number {
  const share = Math.min(1, distance / EDGE_DISTANCE)

  return Math.max(1, share * FASTEST_SCROLL)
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
