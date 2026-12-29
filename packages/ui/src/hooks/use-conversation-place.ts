import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type FlatList,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  type ViewInstance,
} from 'react-native'

import {
  CLOSE_TO_NEWEST,
  countMessagesAfter,
  countScrolledByHand,
  needsAnotherJump,
  type PlacedMessage,
  pickConversationMove,
  pickKeptPlace,
  pickKeyScroll,
  type ScrollStand,
} from '../screens/conversation-lines'
import { useReducedMotion } from './use-reduced-motion'

interface ScrollToIndexFailure {
  index: number
  averageItemLength: number
}

interface ScrollGoal {
  index: number
  // 0 is right over the field, 1 is right under the bar.
  height: number
}

// The line a jump was meant for, until it stands in sight.
interface AimedLine {
  key: string
  height: number
  // Where the last jump ended. Unknown while the list glides there.
  jumpedTo: ScrollStand | null
  // Where the jumps before this one came to a standstill.
  earlierEnds: readonly number[]
}

interface HeldLine {
  key: string
  // From the top of the room.
  top: number
  stand: ScrollStand
}

interface KeyDownEvent {
  nativeEvent: { key: string }
  preventDefault: () => void
}

// The little of a browser's events that a phone's type list leaves out.
interface HandEvent {
  deltaX: number
  deltaY: number
  target: unknown
}

type HandListener = (event: HandEvent) => void

interface WebRoom {
  addEventListener: (name: string, listener: HandListener) => void
  removeEventListener: (name: string, listener: HandListener) => void
}

function isWebRoom(listRoom: unknown): listRoom is WebRoom {
  return (
    IS_WEB &&
    typeof listRoom == 'object' &&
    listRoom != null &&
    'addEventListener' in listRoom
  )
}

// A row of the list: a message, or a line between two of them.
interface PlacedLine {
  kind: string
  key: string
}

interface ConversationPlace<Line extends PlacedLine> {
  messages: readonly PlacedMessage[]
  // The newest first, because the list is turned upside down: it starts at the
  // newest message, and older ones never push what is being read.
  lines: readonly Line[]
  // Whether the messages stand on the screen, and not a sign that they load.
  isShown: boolean
}

const IS_WEB = Platform.OS == 'web'
const FARTHEST_VISIBLE_WAY = 3000
const NEXT_TRY_MILLISECONDS = 40
const STANDSTILL_MILLISECONDS = 150

export function useConversationPlace<Line extends PlacedLine>({
  messages,
  lines,
  isShown,
}: ConversationPlace<Line>) {
  const isMotionReduced = useReducedMotion()
  const list = useRef<FlatList<Line>>(null)
  const room = useRef<ViewInstance>(null)
  const rows = useRef(new Map<string, ViewInstance>())
  const place = useRef({
    scrolled: 0,
    roomHeight: 0,
    hasContent: false,
    isAtNewest: true,
  })
  const heldLine = useRef<HeldLine | null>(null)
  const drawnMessages = useRef(messages)
  const drawnLines = useRef(lines)
  const aimedLine = useRef<AimedLine | null>(null)
  const goal = useRef<ScrollGoal | null>(null)
  const isTravelling = useRef(false)
  const nextTry = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const arrival = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const unreadIndex = lines.findIndex(function isUnreadLine({ kind }) {
    return kind == 'unread'
  })
  // Unseen until it stands at the first unread message, so nothing jumps.
  const [isPlaced, setIsPlaced] = useState(unreadIndex <= 0)

  const newestId = messages.at(-1)?.id
  const [isAtNewest, setIsAtNewest] = useState(true)
  const [lastSeenId, setLastSeenId] = useState(newestId)
  const [wasShown, setWasShown] = useState(isShown)

  // Messages can load long after the screen opened. The list then opens like
  // one that had them from the start.
  if (wasShown != isShown) {
    setWasShown(isShown)
    setIsPlaced(unreadIndex <= 0)
    setIsAtNewest(true)
    setLastSeenId(newestId)
  }

  if (isAtNewest && isPlaced && lastSeenId != newestId) {
    setLastSeenId(newestId)
  }

  useEffect(function forgetTimersAtTheEnd() {
    return function forgetTimers() {
      clearTimeout(nextTry.current)
      clearTimeout(arrival.current)
    }
  }, [])

  const forgetJump = useCallback(function forgetJump() {
    clearTimeout(nextTry.current)
    goal.current = null
    aimedLine.current = null
  }, [])

  useLayoutEffect(
    function startOver() {
      if (isShown) {
        forgetJump()
        heldLine.current = null
        place.current.scrolled = 0
        place.current.isAtNewest = true
      }
    },
    [isShown, forgetJump],
  )

  useLayoutEffect(
    function followNewMessages() {
      const move = pickConversationMove({
        earlier: drawnMessages.current,
        current: messages,
        wasAtNewest: place.current.isAtNewest,
      })

      drawnMessages.current = messages

      if (move == 'toNewest' && isPlaced) {
        forgetJump()
        heldLine.current = null
        list.current?.scrollToOffset({
          offset: 0,
          animated: isMotionReduced == false,
        })
      }
    },
    [messages, isMotionReduced, isPlaced, forgetJump],
  )

  // Whoever scrolls by hand decides where the list goes. An unseen list has to
  // reach its place first, or it would stay unseen.
  useEffect(function followHand() {
    const listRoom: unknown = room.current

    if (isPlaced == false || isWebRoom(listRoom) == false) {
      return
    }

    const element = listRoom

    function followWheel({ deltaX, deltaY }: HandEvent) {
      // Sideways nothing scrolls.
      if (Math.abs(deltaY) > Math.abs(deltaX)) {
        forgetJump()
        // The list has moved already, and its scroll event comes later. What
        // changes until then must not be mixed up with the hand.
        holdScrolledLine()
      }
    }

    function followScrollBar({ target }: HandEvent) {
      if (target == list.current?.getScrollableNode()) {
        forgetJump()
      }
    }

    element.addEventListener('wheel', followWheel)
    element.addEventListener('pointerdown', followScrollBar)
    // A browser takes the finger away from the page once it scrolls with it.
    element.addEventListener('pointercancel', forgetJump)

    return function letHandGo() {
      element.removeEventListener('wheel', followWheel)
      element.removeEventListener('pointerdown', followScrollBar)
      element.removeEventListener('pointercancel', forgetJump)
    }
  })

  useLayoutEffect(
    function rememberLines() {
      drawnLines.current = lines
    },
    [lines],
  )

  // Before the browser paints. The size of the list is only told afterwards,
  // and until then the messages would stand in the wrong place.
  useLayoutEffect(function keepPlaceUnseen() {
    keepHeldLine()
  })

  // While the list goes somewhere by itself, no line is held.
  function startTravel() {
    isTravelling.current = true
    heldLine.current = null
    clearTimeout(arrival.current)
    arrival.current = setTimeout(function arrive() {
      isTravelling.current = false

      if (hasMissedAim()) {
        goToAimedLine(false)
        return
      }

      aimedLine.current = null
      holdLineInSight()
    }, STANDSTILL_MILLISECONDS)
  }

  // The list jumps to where it guesses a line to be. The lines around it are
  // drawn afterwards, and can push it out of sight again.
  function hasMissedAim() {
    const aimed = aimedLine.current

    if (aimed == null || room.current == null) {
      return false
    }

    if (IS_WEB == false) {
      const { scrolled } = place.current
      const isStillMoving = needsAnotherJump(aimed.earlierEnds, scrolled)

      aimed.earlierEnds = [...aimed.earlierEnds, scrolled]

      return isStillMoving
    }

    if (aimed.jumpedTo != null) {
      const wayScrolled = countScrolledByHand({
        earlier: aimed.jumpedTo,
        current: readStand(),
      })

      // Whoever scrolls on by hand isn't taken back.
      if (wayScrolled != 0) {
        return false
      }
    }

    const row = rows.current.get(aimed.key)

    if (row == null) {
      return true
    }

    const sight = room.current.getBoundingClientRect()
    const { top, bottom, height } = row.getBoundingClientRect()
    const topInSight = Math.max(top, sight.top)
    const bottomInSight = Math.min(bottom, sight.bottom)
    const halfOfWhatFits = Math.min(height, sight.height) / 2

    return bottomInSight - topInSight < halfOfWhatFits
  }

  function goToAimedLine(animated: boolean) {
    const aimed = aimedLine.current

    if (aimed == null) {
      return
    }

    const index = drawnLines.current.findIndex(function isAimed({ key }) {
      return key == aimed.key
    })

    if (index == -1) {
      aimedLine.current = null
      return
    }

    const wayToAimed = measureWayTo(aimed)

    if (wayToAimed == null) {
      goal.current = { index, height: aimed.height }
      goToGoal(animated)
      return
    }

    scrollTo(readScrolled() + wayToAimed, animated)
    setIsPlaced(true)
    rememberJump(animated)
  }

  // Once a line is drawn, its place is measured. The list isn't told when a
  // line moves in a browser, and keeps going to where it stood before.
  function measureWayTo({ key, height: heightInRoom }: AimedLine) {
    const row = rows.current.get(key)
    const { roomHeight } = place.current

    if (
      IS_WEB == false ||
      row == null ||
      room.current == null ||
      roomHeight == 0
    ) {
      return null
    }

    const sight = room.current.getBoundingClientRect()
    const { top, height } = row.getBoundingClientRect()
    const drawnScale = sight.height / roomHeight
    const wantedTop = sight.top + (sight.height - height) * (1 - heightInRoom)

    return (wantedTop - top) / drawnScale
  }

  function rememberJump(animated: boolean) {
    if (aimedLine.current != null && animated == false) {
      aimedLine.current.jumpedTo = readStand()
    }
  }

  function scrollTo(offset: number, animated: boolean) {
    startTravel()
    list.current?.scrollToOffset({
      offset: Math.max(0, offset),
      animated: animated && isMotionReduced == false,
    })
  }

  function goToNewest() {
    const isNear = place.current.scrolled < FARTHEST_VISIBLE_WAY

    forgetJump()
    scrollTo(0, isNear)
  }

  function goToGoal(animated: boolean) {
    const currentGoal = goal.current

    if (currentGoal == null) {
      return
    }

    goal.current = null
    startTravel()
    list.current?.scrollToIndex({
      index: currentGoal.index,
      viewPosition: currentGoal.height,
      animated: animated && isMotionReduced == false,
    })

    // A line that was never drawn has no known place. The list says so at once,
    // and comeCloser sets the goal again.
    if (goal.current != null) {
      return
    }

    setIsPlaced(true)

    rememberJump(animated)
  }

  function comeCloser({ index, averageItemLength }: ScrollToIndexFailure) {
    goal.current = { index, height: 1 }
    scrollTo(averageItemLength * index, false)

    clearTimeout(nextTry.current)
    nextTry.current = setTimeout(function tryAgain() {
      goToGoal(false)
    }, NEXT_TRY_MILLISECONDS)
  }

  function goToMessage(messageId: string) {
    // Gliding to a message that isn't drawn would pass a long empty way.
    const isDrawn = rows.current.has(messageId)

    aimedLine.current = {
      key: messageId,
      height: 0.7,
      jumpedTo: null,
      earlierEnds: [],
    }
    goToAimedLine(isDrawn)
  }

  function rememberRow(key: string, row: ViewInstance | null) {
    if (row == null) {
      rows.current.delete(key)
      return
    }

    rows.current.set(key, row)
  }

  // A phone keeps the place by itself. A browser doesn't, so there one line in
  // sight is held where it is, whatever comes in or is drawn around it.
  function holdLineInSight() {
    if (IS_WEB == false || room.current == null) {
      return
    }

    const sight = room.current.getBoundingClientRect()

    for (const [key, row] of rows.current) {
      const { top, bottom } = row.getBoundingClientRect()

      if (top < sight.bottom && bottom > sight.top) {
        heldLine.current = {
          key,
          top: top - sight.top,
          stand: readStand(),
        }
        return
      }
    }
  }

  function keepHeldLine() {
    const held = heldLine.current
    const { roomHeight, isAtNewest: isReadingNewest } = place.current

    if (held == null || room.current == null || isReadingNewest) {
      return
    }

    // The list tells its height a moment after it is drawn.
    if (roomHeight == 0) {
      return
    }

    const row = rows.current.get(held.key)

    // The list forgets lines that are far away.
    if (row == null) {
      holdLineInSight()
      return
    }

    const sight = room.current.getBoundingClientRect()
    const top = row.getBoundingClientRect().top - sight.top
    // The whole screen can be drawn smaller, as on a page that shows a phone.
    const drawnScale = sight.height / roomHeight
    const stand = readStand()
    const wayScrolled = countScrolledByHand({
      earlier: held.stand,
      current: stand,
    })

    // What the reader scrolled since then is not a jump.
    held.top += wayScrolled * drawnScale
    held.stand = stand

    const wayPushed = (held.top - top) / drawnScale

    if (Math.abs(wayPushed) < 0.5) {
      return
    }

    list.current?.scrollToOffset({
      offset: stand.scrolled + wayPushed,
      animated: false,
    })
    held.stand = readStand()

    const wayPutBack = held.stand.scrolled - stand.scrolled
    const isEndInTheWay = Math.abs(wayPushed - wayPutBack) > 1

    // The list can't go past its ends. What is seen then is the new place, or
    // the line would jump later, once there is room.
    if (isEndInTheWay) {
      held.top = top + wayPutBack * drawnScale
    }
  }

  function readStand(): ScrollStand {
    return { scrolled: readScrolled(), farthest: readFarthest() }
  }

  // The scroll event of this frame may still be on its way, so ask the list.
  function readScrolled() {
    const scroller: unknown = list.current?.getScrollableNode()

    if (
      typeof scroller == 'object' &&
      scroller != null &&
      'scrollTop' in scroller &&
      typeof scroller.scrollTop == 'number'
    ) {
      return scroller.scrollTop
    }

    return place.current.scrolled
  }

  // How far up the oldest end is.
  function readFarthest() {
    const scroller: unknown = list.current?.getScrollableNode()

    if (
      typeof scroller == 'object' &&
      scroller != null &&
      'scrollHeight' in scroller &&
      typeof scroller.scrollHeight == 'number'
    ) {
      return scroller.scrollHeight - place.current.roomHeight
    }

    return Number.POSITIVE_INFINITY
  }

  function followContent() {
    place.current.hasContent = true

    if (isPlaced == false) {
      goToUnread()
      return
    }

    keepHeldLine()
  }

  // The list and its content tell their heights in any order. Before both are
  // known, the list would go too far and jump back in sight of the reader.
  function goToUnread() {
    const { roomHeight, hasContent } = place.current

    if (roomHeight == 0 || hasContent == false || goal.current != null) {
      return
    }

    aimedLine.current = {
      key: 'unread',
      height: 1,
      jumpedTo: null,
      earlierEnds: [],
    }
    goToAimedLine(false)
  }

  function measureRoom({ nativeEvent }: LayoutChangeEvent) {
    place.current.roomHeight = nativeEvent.layout.height

    if (isPlaced == false) {
      goToUnread()
    }
  }

  function followScroll({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) {
    const scrolled = nativeEvent.contentOffset.y
    const isNowAtNewest = scrolled < CLOSE_TO_NEWEST

    place.current.scrolled = scrolled
    place.current.isAtNewest = isNowAtNewest
    setIsAtNewest(isNowAtNewest)

    if (isTravelling.current) {
      startTravel()
      return
    }

    holdScrolledLine()
  }

  function holdScrolledLine() {
    if (isTravelling.current || isHeldLineStill()) {
      return
    }

    holdLineInSight()
  }

  // Nobody scrolled when the list was only put back in its place. Holding the
  // same line again would take each rounded pixel for its new place.
  function isHeldLineStill() {
    const held = heldLine.current

    if (held == null || room.current == null) {
      return false
    }

    const row = rows.current.get(held.key)

    if (row == null) {
      return false
    }

    const sight = room.current.getBoundingClientRect()
    const { top, bottom } = row.getBoundingClientRect()

    if (top >= sight.bottom || bottom <= sight.top) {
      return false
    }

    const wayScrolled = countScrolledByHand({
      earlier: held.stand,
      current: readStand(),
    })

    return wayScrolled == 0
  }

  // The same on a phone, where a finger drags the list away from a jump.
  function followDrag() {
    if (isPlaced) {
      forgetJump()
    }
  }

  // Upside down, a browser would take the arrow keys the wrong way round.
  function followKeys(event: KeyDownEvent) {
    const distance = pickKeyScroll(
      event.nativeEvent.key,
      place.current.roomHeight,
    )

    if (distance != 0) {
      event.preventDefault()
      forgetJump()
      scrollTo(place.current.scrolled + distance, false)
    }
  }

  return {
    list,
    room,
    isPlaced,
    isAtNewest,
    keptPlace: pickKeptPlace({
      isAtNewest,
      isMotionReduced,
    }),
    missedCount: countMessagesAfter(messages, lastSeenId),
    goToNewest,
    goToMessage,
    comeCloser,
    rememberRow,
    followContent,
    measureRoom,
    followScroll,
    followDrag,
    followKeys,
  }
}
