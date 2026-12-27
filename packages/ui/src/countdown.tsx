import { useEffect, useRef, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Entrance, type EntrancePreset } from './entrance'
import { MovingNumber, type NumberEffect } from './moving-number'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type CountdownUnit = 'days' | 'hours' | 'minutes' | 'seconds'
export type CountdownVariant = 'boxes' | 'line'
export type CountdownSize = 'sm' | 'md' | 'lg'
export type CountdownLabels = Record<CountdownUnit, string>

export interface CountdownPart {
  unit: CountdownUnit
  amount: number
}

interface CountdownProps {
  endsAt: Date | number
  variant?: CountdownVariant
  size?: CountdownSize
  units?: readonly CountdownUnit[]
  labels?: Partial<CountdownLabels>
  onEnd?: () => void
  describeTimeLeft?: (parts: readonly CountdownPart[]) => string
  numberEffect?: NumberEffect
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CountdownPartProps {
  part: CountdownPart
  figure: string
  label: string
  numberEffect: NumberEffect | undefined
  size: CountdownSize
}

export function Countdown({
  endsAt,
  variant = 'boxes',
  size = 'md',
  units = UNITS_FROM_LARGEST,
  labels,
  onEnd,
  describeTimeLeft = describeInEnglish,
  numberEffect,
  style,
  entrance,
}: CountdownProps) {
  const looks = useLooks(describeLooks)
  const millisecondsLeft = useMillisecondsLeft(Number(endsAt), onEnd)
  const isWaitingForClock = millisecondsLeft == null
  const parts = splitTimeLeft(millisecondsLeft ?? 0, units)
  const shownLabels = { ...pickEnglishLabels(variant), ...labels }

  // The first real time replaces the empty figures without a movement.
  function pickNumberEffect() {
    if (isWaitingForClock) {
      return 'none'
    }

    return numberEffect
  }

  function showPart(part: CountdownPart) {
    const partProps = {
      part,
      figure: writeFigure(part.amount, isWaitingForClock),
      label: shownLabels[part.unit],
      numberEffect: pickNumberEffect(),
      size,
    }

    switch (variant) {
      case 'boxes':
        return <CountdownBox key={part.unit} {...partProps} />

      case 'line':
        return <CountdownWord key={part.unit} {...partProps} />
    }
  }

  function pickSpokenTime() {
    if (isWaitingForClock) {
      return undefined
    }

    return describeTimeLeft(parts)
  }

  // The spoken words are a label, not live text, so a screen reader reads the
  // time when a person gets there and stays quiet every other second.
  return (
    <Entrance preset={entrance} style={style}>
      <View
        accessibilityLabel={pickSpokenTime()}
        accessibilityRole="timer"
        accessible
        style={pickRowLook(variant, looks)}
      >
        {parts.map(showPart)}
      </View>
    </Entrance>
  )
}

function CountdownBox({
  figure,
  label,
  numberEffect,
  size,
}: CountdownPartProps) {
  const looks = useLooks(describeLooks)
  const boxSize = pickBoxSize(size, looks)

  return (
    <View aria-hidden style={[looks.box, boxSize.box]}>
      <MovingNumber
        effect={numberEffect}
        style={[looks.figure, boxSize.figure]}
      >
        {figure}
      </MovingNumber>
      <Text numberOfLines={1} style={[looks.caption, boxSize.caption]}>
        {label}
      </Text>
    </View>
  )
}

function CountdownWord({
  figure,
  label,
  numberEffect,
  size,
}: CountdownPartProps) {
  const looks = useLooks(describeLooks)
  const wordSize = pickWordSize(size, looks)

  return (
    <View aria-hidden style={looks.word}>
      <MovingNumber effect={numberEffect} style={[looks.figure, wordSize]}>
        {figure}
      </MovingNumber>
      <Text style={[looks.suffix, wordSize]}>{label}</Text>
    </View>
  )
}

// Nothing until the screen is up: a page that is built ahead of time has another
// clock than the browser that opens it.
function useMillisecondsLeft(
  endsAt: number,
  onEnd: (() => void) | undefined,
): number | null {
  const [millisecondsLeft, setMillisecondsLeft] = useState<number | null>(null)
  const latestOnEnd = useRef(onEnd)

  useEffect(function rememberOnEnd() {
    latestOnEnd.current = onEnd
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
          latestOnEnd.current?.()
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

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    boxes: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    line: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: theme.actionGap,
    },
    box: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: theme.secondary,
    },
    boxSmall: {
      minWidth: 58,
      paddingHorizontal: 4,
      paddingVertical: 8,
    },
    boxMedium: {
      minWidth: 68,
      paddingHorizontal: 8,
      paddingVertical: 12,
    },
    boxLarge: {
      minWidth: 88,
      paddingHorizontal: 12,
      paddingVertical: 18,
    },
    figure: {
      color: theme.foreground,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    figureSmall: {
      fontSize: 20,
      lineHeight: 26,
    },
    figureMedium: {
      fontSize: 28,
      lineHeight: 34,
      letterSpacing: -0.4,
    },
    figureLarge: {
      fontSize: 42,
      lineHeight: 48,
      letterSpacing: -1,
    },
    caption: {
      color: theme.mutedForeground,
    },
    captionSmall: {
      fontSize: 11,
      lineHeight: 14,
    },
    captionMedium: {
      fontSize: 12,
      lineHeight: 16,
    },
    captionLarge: {
      fontSize: 14,
      lineHeight: 20,
    },
    word: {
      flexDirection: 'row',
      gap: 1,
    },
    suffix: {
      color: theme.mutedForeground,
    },
    wordSmall: {
      fontSize: 13,
      lineHeight: 18,
    },
    wordMedium: {
      fontSize: 16,
      lineHeight: 22,
    },
    wordLarge: {
      fontSize: 24,
      lineHeight: 32,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickRowLook(variant: CountdownVariant, looks: Looks) {
  switch (variant) {
    case 'boxes':
      return looks.boxes

    case 'line':
      return looks.line
  }
}

function pickBoxSize(size: CountdownSize, looks: Looks) {
  switch (size) {
    case 'sm':
      return {
        box: looks.boxSmall,
        figure: looks.figureSmall,
        caption: looks.captionSmall,
      }

    case 'md':
      return {
        box: looks.boxMedium,
        figure: looks.figureMedium,
        caption: looks.captionMedium,
      }

    case 'lg':
      return {
        box: looks.boxLarge,
        figure: looks.figureLarge,
        caption: looks.captionLarge,
      }
  }
}

function pickWordSize(size: CountdownSize, looks: Looks) {
  switch (size) {
    case 'sm':
      return looks.wordSmall

    case 'md':
      return looks.wordMedium

    case 'lg':
      return looks.wordLarge
  }
}

const SECOND = 1000

const UNITS_FROM_LARGEST: readonly CountdownUnit[] = [
  'days',
  'hours',
  'minutes',
  'seconds',
]

const MILLISECONDS_IN_UNIT: Record<CountdownUnit, number> = {
  days: 24 * 60 * 60 * SECOND,
  hours: 60 * 60 * SECOND,
  minutes: 60 * SECOND,
  seconds: SECOND,
}

const boxLabels: CountdownLabels = {
  days: 'Days',
  hours: 'Hours',
  minutes: 'Minutes',
  seconds: 'Seconds',
}

const lineLabels: CountdownLabels = {
  days: 'd',
  hours: 'h',
  minutes: 'm',
  seconds: 's',
}

function pickEnglishLabels(variant: CountdownVariant): CountdownLabels {
  switch (variant) {
    case 'boxes':
      return boxLabels

    case 'line':
      return lineLabels
  }
}

export function readTimeLeft(endsAt: number, now: number): number {
  return Math.max(0, endsAt - now)
}

// Wakes up exactly when the shown second changes.
export function readTickDelay(millisecondsLeft: number): number {
  const partOfSecond = millisecondsLeft % SECOND

  if (partOfSecond == 0) {
    return SECOND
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
export function describeInEnglish(parts: readonly CountdownPart[]): string {
  const isOver = parts.every(function isEmpty(part) {
    return part.amount == 0
  })

  if (isOver) {
    return 'Time is up'
  }

  const spokenParts = parts.filter(function isWorthSaying(part) {
    return part.unit != 'seconds' && part.amount > 0
  })

  if (spokenParts.length == 0) {
    return 'Less than a minute left'
  }

  const spokenAmounts = spokenParts.map(writeSpokenAmount)

  return `${spokenAmounts.join(', ')} left`
}

function writeSpokenAmount({ unit, amount }: CountdownPart): string {
  if (amount == 1) {
    return `1 ${spokenSingleUnit[unit]}`
  }

  return `${amount} ${unit}`
}

const spokenSingleUnit: CountdownLabels = {
  days: 'day',
  hours: 'hour',
  minutes: 'minute',
  seconds: 'second',
}

prepareLooks(describeLooks)
