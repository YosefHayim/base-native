import { useEffect, useRef, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    countdown: CountdownWords
  }
}

export type CountdownUnit = 'days' | 'hours' | 'minutes' | 'seconds'
export type CountdownVariant = 'boxes' | 'line'
export type CountdownSize = 'sm' | 'md' | 'lg'
export type CountdownUnitWords = Record<CountdownUnit, string>

interface CountdownWords extends CountdownUnitWords {
  shortDays: string
  shortHours: string
  shortMinutes: string
  shortSeconds: string
  countDays: (count: number) => string
  countHours: (count: number) => string
  countMinutes: (count: number) => string
  timeLeft: (counts: string) => string
  lastMinute: string
  timeIsUp: string
}

export interface CountdownPart {
  unit: CountdownUnit
  amount: number
}

interface CountdownProps {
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
  words: passedWords,
  onFinish,
  numberEffect,
  style,
  entrance,
}: CountdownProps) {
  const styles = useStyles(createStyles)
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
        style={pickRowLook(variant, styles)}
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
  const styles = useStyles(createStyles)
  const boxSize = pickBoxSize(size, styles)

  return (
    <View aria-hidden style={[styles.box, boxSize.box]}>
      <MovingNumber
        effect={numberEffect}
        style={[styles.figure, boxSize.figure]}
      >
        {figure}
      </MovingNumber>
      <Text numberOfLines={1} style={[styles.caption, boxSize.caption]}>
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
  const styles = useStyles(createStyles)
  const wordSize = pickWordSize(size, styles)

  return (
    <View aria-hidden style={styles.word}>
      <MovingNumber effect={numberEffect} style={[styles.figure, wordSize]}>
        {figure}
      </MovingNumber>
      <Text style={[styles.suffix, wordSize]}>{label}</Text>
    </View>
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    boxes: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
    },
    line: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.actionGap,
    },
    box: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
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
      color: design.foreground,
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
      color: design.mutedForeground,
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
      color: design.mutedForeground,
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickRowLook(variant: CountdownVariant, styles: Styles) {
  switch (variant) {
    case 'boxes':
      return styles.boxes

    case 'line':
      return styles.line
  }
}

function pickBoxSize(size: CountdownSize, styles: Styles) {
  switch (size) {
    case 'sm':
      return {
        box: styles.boxSmall,
        figure: styles.figureSmall,
        caption: styles.captionSmall,
      }

    case 'md':
      return {
        box: styles.boxMedium,
        figure: styles.figureMedium,
        caption: styles.captionMedium,
      }

    case 'lg':
      return {
        box: styles.boxLarge,
        figure: styles.figureLarge,
        caption: styles.captionLarge,
      }
  }
}

function pickWordSize(size: CountdownSize, styles: Styles) {
  switch (size) {
    case 'sm':
      return styles.wordSmall

    case 'md':
      return styles.wordMedium

    case 'lg':
      return styles.wordLarge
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

export const englishWords = {
  // Under the figures.
  days: 'Days',
  hours: 'Hours',
  minutes: 'Minutes',
  seconds: 'Seconds',
  // Right behind the figures, such as 02h 15m.
  shortDays: 'd',
  shortHours: 'h',
  shortMinutes: 'm',
  shortSeconds: 's',
  // Only heard, with a screen reader.
  countDays(count: number) {
    if (count == 1) {
      return '1 day'
    }

    return `${count} days`
  },
  countHours(count: number) {
    if (count == 1) {
      return '1 hour'
    }

    return `${count} hours`
  },
  countMinutes(count: number) {
    if (count == 1) {
      return '1 minute'
    }

    return `${count} minutes`
  },
  // The counts from above, such as "1 day, 4 hours".
  timeLeft(counts: string) {
    return `${counts} left`
  },
  lastMinute: 'Less than a minute left',
  timeIsUp: 'Time is up',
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

prepareStyles(createStyles)
