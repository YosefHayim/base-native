import { useState } from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  Platform,
} from 'react-native'

import { readKeySlot } from './chart-frame'

interface ReaderRequest {
  slotCount: number
  // Where reading begins. The last place without it, which is the latest day.
  startSlot?: number
  isRightToLeft: boolean
  // The whole chart in one sentence.
  label: string
  writeSlot: (slot: number) => string
}

// Reading one place after the other with the keyboard or a screen reader.
export function useChartReader({
  slotCount,
  startSlot = slotCount - 1,
  isRightToLeft,
  label,
  writeSlot,
}: ReaderRequest) {
  const [readSlot, setReadSlot] = useState<number | null>(null)
  const lastSlot = slotCount - 1
  let slot = readSlot

  // The chart may show fewer places than a moment ago.
  if (slot != null) {
    slot = Math.min(slot, lastSlot)
  }

  const spokenSlot = slot ?? startSlot
  const spokenReading = writeSlot(spokenSlot)

  function startReading() {
    setReadSlot(spokenSlot)
  }

  function stopReading() {
    setReadSlot(null)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextSlot = readKeySlot(event.nativeEvent.key, {
      slot,
      slotCount,
      isRightToLeft,
    })

    if (nextSlot == null) {
      return
    }

    // The arrows would also scroll the page.
    event.preventDefault()
    setReadSlot(nextSlot)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    let nextSlot = spokenSlot - 1

    if (event.nativeEvent.actionName == 'increment') {
      nextSlot = spokenSlot + 1
    }

    setReadSlot(Math.min(lastSlot, Math.max(0, nextSlot)))
  }

  return {
    slot,
    setSlot: setReadSlot,
    readerProps: {
      accessibilityActions: READING_ACTIONS,
      accessibilityLabel: label,
      ...describeSpokenPlace({
        place: spokenSlot,
        placeCount: slotCount,
        words: spokenReading,
      }),
      accessible: true,
      onAccessibilityAction: handleAccessibilityAction,
      onBlur: stopReading,
      onFocus: startReading,
      onKeyDown: handleKeyDown,
      role: 'slider',
      tabIndex: 0,
    } as const,
  }
}

export const READING_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

interface SpokenPlace {
  place: number
  placeCount: number
  words: string
}

// A phone takes only whole numbers here, so it gets the words alone.
export function describeSpokenPlace({ place, placeCount, words }: SpokenPlace) {
  if (Platform.OS == 'web') {
    return {
      'aria-valuemin': 1,
      'aria-valuemax': placeCount,
      'aria-valuenow': place + 1,
      'aria-valuetext': words,
    }
  }

  return { 'aria-valuetext': words }
}
