import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  type FlatList,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  type ViewInstance,
} from 'react-native'

import {
  type ConversationLine,
  type ConversationMessage,
  countMessagesAfter,
  pickConversationMove,
  pickKeyScroll,
} from './conversation-lines'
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

interface HeldLine {
  key: string
  // From the top of the room.
  top: number
  scrolled: number
}

interface KeyDownEvent {
  nativeEvent: { key: string }
  preventDefault: () => void
}

interface ConversationPlace {
  messages: readonly ConversationMessage[]
  // The newest first, because the list is turned upside down: it starts at the
  // newest message, and older ones never push what is being read.
  lines: readonly ConversationLine[]
  // Whether the messages stand on the screen, and not a sign that they load.
  isShown: boolean
}

const IS_WEB = Platform.OS == 'web'
// Less than a line over the newest message still counts as being there.
const CLOSE_TO_NEWEST = 40
const FARTHEST_VISIBLE_WAY = 3000
const NEXT_TRY_MILLISECONDS = 40
const STANDSTILL_MILLISECONDS = 150

export function useConversationPlace({
  messages,
  lines,
  isShown,
}: ConversationPlace) {
  const isMotionReduced = useReducedMotion()
  const list = useRef<FlatList<ConversationLine>>(null)
  const room = useRef<ViewInstance>(null)
  const rows = useRef(new Map<string, ViewInstance>())
  const place = useRef({ scrolled: 0, roomHeight: 0, isAtNewest: true })
  const heldLine = useRef<HeldLine | null>(null)
  const drawnMessages = useRef(messages)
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

  useLayoutEffect(
    function startOver() {
      if (isShown) {
        clearTimeout(nextTry.current)
        goal.current = null
        heldLine.current = null
        place.current.scrolled = 0
        place.current.isAtNewest = true
      }
    },
    [isShown],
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
        heldLine.current = null
        list.current?.scrollToOffset({
          offset: 0,
          animated: isMotionReduced == false,
        })
      }
    },
    [messages, isMotionReduced, isPlaced],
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
      holdLineInSight()
    }, STANDSTILL_MILLISECONDS)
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

    goal.current = null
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
    if (goal.current == null) {
      setIsPlaced(true)
    }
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
    const index = lines.findIndex(function isMessage({ key }) {
      return key == messageId
    })

    if (index == -1) {
      return
    }

    goal.current = { index, height: 0.7 }
    goToGoal(true)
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
          scrolled: readScrolled(),
        }
        return
      }
    }
  }

  function keepHeldLine() {
    const held = heldLine.current

    if (held == null || room.current == null || place.current.isAtNewest) {
      return
    }

    const row = rows.current.get(held.key)

    if (row == null) {
      return
    }

    const sight = room.current.getBoundingClientRect()
    const top = row.getBoundingClientRect().top - sight.top
    // The whole screen can be drawn smaller, as on a page that shows a phone.
    const drawnScale = sight.height / place.current.roomHeight
    const wayMoved = (held.top - top) / drawnScale
    const scrolled = readScrolled()
    // What the reader scrolled since then is not a jump.
    const wayPushed = wayMoved + scrolled - held.scrolled

    if (Math.abs(wayPushed) < 0.5) {
      return
    }

    held.scrolled = scrolled + wayPushed
    held.top = top + wayPushed * drawnScale
    list.current?.scrollToOffset({
      offset: held.scrolled,
      animated: false,
    })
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

  function followContent() {
    if (isPlaced == false) {
      if (goal.current == null) {
        goal.current = { index: unreadIndex, height: 1 }
        goToGoal(false)
      }

      return
    }

    keepHeldLine()
  }

  function measureRoom({ nativeEvent }: LayoutChangeEvent) {
    place.current.roomHeight = nativeEvent.layout.height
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

    holdLineInSight()
  }

  // Upside down, a browser would take the arrow keys the wrong way round.
  function followKeys(event: KeyDownEvent) {
    const distance = pickKeyScroll(
      event.nativeEvent.key,
      place.current.roomHeight,
    )

    if (distance != 0) {
      event.preventDefault()
      scrollTo(place.current.scrolled + distance, false)
    }
  }

  return {
    list,
    room,
    isPlaced,
    isAtNewest,
    missedCount: countMessagesAfter(messages, lastSeenId),
    goToNewest,
    goToMessage,
    comeCloser,
    rememberRow,
    followContent,
    measureRoom,
    followScroll,
    followKeys,
  }
}
