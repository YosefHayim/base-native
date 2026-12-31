// How a countdown works. How it looks is in countdown.tsx.
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

import type { SomeWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import type { NumberEffect } from '../../motion/moving-number/moving-number'
import { MILLISECONDS_IN_SECOND } from '../time-units'
import {
  type CountdownUnit,
  type CountdownUnitWords,
  type CountdownWords,
  englishWords,
} from './words'

export type CountdownVariant = 'boxes' | 'line'
export type CountdownSize = 'sm' | 'md' | 'lg'

export interface CountdownPart {
  unit: CountdownUnit
  amount: number
}

export interface CountdownProps {
  endsAt: Date | number
  variant?: CountdownVariant
  size?: CountdownSize
  units?: readonly CountdownUnit[]
  words?: SomeWords<CountdownWords>
  onFinish?: () => void
  numberEffect?: NumberEffect
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// One unit as it is shown.
export interface ShownCountdownPart {
  unit: CountdownUnit
  figure: string
  label: string
  numberEffect: NumberEffect | undefined
}

type CountdownRowProps = Omit<CountdownProps, 'variant' | 'size'> & {
  variant: CountdownVariant
  rowStyle: StyleProp<ViewStyle>
  showPart: (part: ShownCountdownPart) => ReactNode
}

export function CountdownRow({
  endsAt,
  variant,
  units = UNITS_FROM_LARGEST,
  words: passedWords,
  onFinish,
  numberEffect,
  style,
  entrance,
  rowStyle,
  showPart,
}: CountdownRowProps) {
  const millisecondsLeft = useMillisecondsLeft(Number(endsAt), onFinish)
  const isWaitingForClock = millisecondsLeft == null
  const parts = splitTimeLeft(millisecondsLeft ?? 0, units)
  const words = useWords('countdown', englishWords, passedWords)
  const shownLabels = pickLabels(variant, words)

  // The first real time replaces the empty figures without a movement.
  function pickNumberEffect() {
    if (isWaitingForClock) {
      return 'none'
    }

    return numberEffect
  }

  function showCountedPart(part: CountdownPart) {
    return showPart({
      unit: part.unit,
      figure: writeFigure(part.amount, isWaitingForClock),
      label: shownLabels[part.unit],
      numberEffect: pickNumberEffect(),
    })
  }

  function pickSpokenTime() {
    if (isWaitingForClock) {
      return undefined
    }

    return sayTimeLeft(parts, words)
  }

  // The spoken words are a label, not live text, so a screen reader reads the
  // time when a person gets there and stays quiet every other second.
  return (
    <Entrance preset={entrance} style={style}>
      <View
        accessibilityLabel={pickSpokenTime()}
        accessibilityRole="timer"
        accessible
        style={rowStyle}
      >
        {parts.map(showCountedPart)}
      </View>
    </Entrance>
  )
}

// Nothing until the screen is up: a page that is built ahead of time has another
// clock than the browser that opens it.
function useMillisecondsLeft(
  endsAt: number,
  onFinish: (() => void) | undefined,
): number | null {
  const [millisecondsLeft, setMillisecondsLeft] = useState<number | null>(null)
  const latestOnFinish = useRef(onFinish)

  useEffect(function rememberOnEnd() {
    latestOnFinish.current = onFinish
  })

  useEffect(
    function followClock() {
      let nextTick: ReturnType<typeof setTimeout>

      // Reads the clock on every tick. Counting the ticks would go wrong when the
      // phone or the browser tab sleeps.
      function tick() {
        // Without a real date it shows zeros, but nothing has ended.
        if (Number.isNaN(endsAt)) {
          setMillisecondsLeft(0)
          return
        }

        const timeLeft = readTimeLeft(endsAt, Date.now())

        setMillisecondsLeft(timeLeft)

        if (timeLeft == 0) {
          latestOnFinish.current?.()
          return
        }

        nextTick = setTimeout(tick, readTickDelay(timeLeft))
      }

      nextTick = setTimeout(tick, 0)

      return function stopClock() {
        clearTimeout(nextTick)
      }
    },
    [endsAt],
  )

  return millisecondsLeft
}

const UNITS_FROM_LARGEST: readonly CountdownUnit[] = [
  'days',
  'hours',
  'minutes',
  'seconds',
]

const MILLISECONDS_IN_UNIT: Record<CountdownUnit, number> = {
  days: 24 * 60 * 60 * MILLISECONDS_IN_SECOND,
  hours: 60 * 60 * MILLISECONDS_IN_SECOND,
  minutes: 60 * MILLISECONDS_IN_SECOND,
  seconds: MILLISECONDS_IN_SECOND,
}

function pickLabels(
  variant: CountdownVariant,
  words: CountdownWords,
): CountdownUnitWords {
  switch (variant) {
    case 'boxes':
      return words

    case 'line':
      return {
        days: words.shortDays,
        hours: words.shortHours,
        minutes: words.shortMinutes,
        seconds: words.shortSeconds,
      }
  }
}

export function readTimeLeft(endsAt: number, now: number): number {
  return Math.max(0, endsAt - now)
}

// Wakes up exactly when the shown second changes.
export function readTickDelay(millisecondsLeft: number): number {
  const partOfSecond = millisecondsLeft % MILLISECONDS_IN_SECOND

  if (partOfSecond == 0) {
    return MILLISECONDS_IN_SECOND
  }

  return partOfSecond
}

// The largest shown unit takes everything above it: without days, two days are
// 48 hours. The smallest one rounds up, so zero is only shown when time is over.
export function splitTimeLeft(
  millisecondsLeft: number,
  units: readonly CountdownUnit[],
): readonly CountdownPart[] {
  const shownUnits = UNITS_FROM_LARGEST.filter(function isShown(unit) {
    return units.includes(unit)
  })

  const smallestUnit = shownUnits.at(-1)

  if (smallestUnit == null) {
    return []
  }

  const smallestLength = MILLISECONDS_IN_UNIT[smallestUnit]
  let remaining = Math.ceil(millisecondsLeft / smallestLength) * smallestLength

  return shownUnits.map(function takeUnit(unit) {
    const unitLength = MILLISECONDS_IN_UNIT[unit]
    const amount = Math.floor(remaining / unitLength)

    remaining = remaining - amount * unitLength

    return { unit, amount }
  })
}

function writeFigure(amount: number, isWaitingForClock: boolean): string {
  if (isWaitingForClock) {
    return '--'
  }

  return String(amount).padStart(2, '0')
}

// Leaves the seconds out: they are gone before the sentence is spoken.
export function sayTimeLeft(
  parts: readonly CountdownPart[],
  words: CountdownWords,
): string {
  const isOver = parts.every(function isEmpty(part) {
    return part.amount == 0
  })

  if (isOver) {
    return words.timeIsUp
  }

  const spokenCounts: string[] = []

  for (const { unit, amount } of parts) {
    if (unit == 'days' && amount > 0) {
      spokenCounts.push(words.countDays(amount))
    }

    if (unit == 'hours' && amount > 0) {
      spokenCounts.push(words.countHours(amount))
    }

    if (unit == 'minutes' && amount > 0) {
      spokenCounts.push(words.countMinutes(amount))
    }
  }

  if (spokenCounts.length == 0) {
    return words.lastMinute
  }

  return words.timeLeft(spokenCounts.join(', '))
}
