import { type ComponentRef, useLayoutEffect, useRef } from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  Platform,
  type View,
  type ViewProps,
} from 'react-native'

import {
  type CalendarEvent,
  type EventMove,
  isDayLong,
} from './event-calendar-times'
import type { CalendarWriter, EventCalendarWords } from './event-calendar-words'
import type { CarryTouches } from './event-carry'

// What every drawn event needs from the calendar it lies in.
export interface EventTools {
  words: EventCalendarWords
  writer: CalendarWriter
  now: Date | undefined
  step: number
  isRightToLeft: boolean
  isChangeable: boolean
  isPressable: boolean
  hintId: string
  // The event the keys moved last, and how often. It keeps the focus.
  stepped: { id: string; count: number }
  onMove: (id: string, move: EventMove) => void
  onStep: (id: string, move: EventMove) => void
  onPress: (id: string) => void
  onLiftedChange: ((lifted: boolean) => void) | undefined
}

interface EventHandleOptions {
  event: CalendarEvent
  tools: EventTools
  touches: CarryTouches
  // How far one press of the down arrow goes.
  downMove: Omit<EventMove, 'grip'>
  onWebClick: (id: string) => void
  onCancel: () => void
}

export interface ArrowMove {
  across: number
  down: number
}

export function readArrowMove(
  key: string,
  isRightToLeft: boolean,
): ArrowMove | null {
  let endward = 1

  if (isRightToLeft) {
    endward = -1
  }

  switch (key) {
    case 'ArrowRight':
      return { across: endward, down: 0 }

    case 'ArrowLeft':
      return { across: -endward, down: 0 }

    case 'ArrowDown':
      return { across: 0, down: 1 }

    case 'ArrowUp':
      return { across: 0, down: -1 }

    default:
      return null
  }
}

// One way for a finger, a mouse, the keys and a screen reader.
export function useEventHandle({
  event,
  tools,
  touches,
  downMove,
  onWebClick,
  onCancel,
}: EventHandleOptions) {
  const handleRef = useRef<ComponentRef<typeof View>>(null)
  const { stepped, words, isChangeable, isPressable } = tools
  let ownSteps = 0

  if (stepped.id == event.id) {
    ownSteps = stepped.count
  }

  // A moved event may change its place in the page, and a browser drops the
  // focus on the way.
  useLayoutEffect(
    function keepFocus() {
      if (ownSteps > 0 && Platform.OS == 'web') {
        handleRef.current?.focus()
      }
    },
    [ownSteps],
  )

  function step(grip: EventMove['grip'], { across, down }: ArrowMove) {
    const dayCount = across + down * downMove.dayCount
    const minutes = down * downMove.minutes

    if (dayCount != 0 || minutes != 0) {
      tools.onStep(event.id, { grip, dayCount, minutes })
    }
  }

  function handleKeyDown(keyEvent: KeyDownEvent) {
    const { key, shiftKey } = keyEvent.nativeEvent
    const arrow = readArrowMove(key, tools.isRightToLeft)

    if (key == 'Escape') {
      onCancel()
      return
    }

    // A browser turns these keys into a click by itself.
    if (Platform.OS != 'web' && (key == 'Enter' || key == ' ')) {
      tools.onPress(event.id)
      return
    }

    if (arrow == null || isChangeable == false) {
      return
    }

    // The arrow keys would also scroll.
    keyEvent.preventDefault()

    if (shiftKey == false) {
      step('all', arrow)
      return
    }

    // The end of an event with hours moves in minutes, of a longer one in days.
    if (isDayLong(event)) {
      step('end', { across: arrow.across, down: 0 })
      return
    }

    if (downMove.minutes != 0) {
      step('end', { across: 0, down: arrow.down })
    }
  }

  function handleAccessibilityAction(actionEvent: AccessibilityActionEvent) {
    switch (actionEvent.nativeEvent.actionName) {
      case 'activate':
        tools.onPress(event.id)
        return

      case 'moveEarlier':
        step('all', { across: 0, down: -1 })
        return

      case 'moveLater':
        step('all', { across: 0, down: 1 })
        return

      case 'moveDayBefore':
        step('all', { across: -1, down: 0 })
        return

      case 'moveDayAfter':
        step('all', { across: 1, down: 0 })
        return

      case 'shorten':
        stepLength(-1)
        return

      case 'lengthen':
        stepLength(1)
    }
  }

  function stepLength(steps: number) {
    if (isDayLong(event)) {
      step('end', { across: steps, down: 0 })
      return
    }

    step('end', { across: 0, down: steps })
  }

  function listActions() {
    const actions = []

    if (isPressable) {
      actions.push({ name: 'activate' })
    }

    if (isChangeable) {
      actions.push(
        { name: 'moveDayBefore', label: words.moveDayBefore },
        { name: 'moveDayAfter', label: words.moveDayAfter },
      )
    }

    if (isChangeable && downMove.minutes != 0) {
      actions.push(
        { name: 'moveEarlier', label: words.moveEarlier },
        { name: 'moveLater', label: words.moveLater },
      )
    }

    if (isChangeable && (downMove.minutes != 0 || isDayLong(event))) {
      actions.push(
        { name: 'shorten', label: words.shorten },
        { name: 'lengthen', label: words.lengthen },
      )
    }

    return actions
  }

  function handleWebClick() {
    onWebClick(event.id)
  }

  const isTouchable = isChangeable || isPressable
  const webClicks = { onClick: handleWebClick }
  const spokenEvent: ViewProps = {
    accessible: true,
    accessibilityLabel: tools.writer.eventWords(event),
  }

  if (isTouchable == false) {
    return { handleRef, handleParts: spokenEvent }
  }

  const handleParts: ViewProps = {
    ...spokenEvent,
    accessibilityActions: listActions(),
    accessibilityRole: 'button',
    onAccessibilityAction: handleAccessibilityAction,
    onKeyDown: handleKeyDown,
    tabIndex: 0,
    ...touches,
    ...(isChangeable && { 'aria-describedby': tools.hintId }),
    ...(Platform.OS == 'web' && webClicks),
  }

  return { handleRef, handleParts }
}
