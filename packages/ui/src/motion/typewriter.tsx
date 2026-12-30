import { useEffect, useEffectEvent, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text'

export type TypewriterSize = 'sm' | 'md' | 'lg'
export type TypewriterVariant = 'default' | 'muted'

interface TypewriterProps {
  lines: readonly string[]
  loop?: boolean
  lettersPerSecond?: number
  onFinish?: () => void
  size?: TypewriterSize
  variant?: TypewriterVariant
  style?: StyleProp<ViewStyle>
}

interface TypingStep {
  lineIndex: number
  letterCount: number
  isErasing: boolean
}

interface TypingPlan {
  letterCounts: readonly number[]
  isLooping: boolean
}

interface TypedLineProps {
  line: string
  letterCount: number
  hasCaret: boolean
  isCaretBlinking: boolean
  size: TypewriterSize
  variant: TypewriterVariant
}

interface CaretProps {
  isBlinking: boolean
}

export function Typewriter({ lines, ...typing }: TypewriterProps) {
  // Other words start from the first letter again.
  return <TypedLines key={lines.join('\n')} lines={lines} {...typing} />
}

function TypedLines({
  lines,
  loop: isLooping = false,
  lettersPerSecond = 28,
  onFinish,
  size = 'md',
  variant = 'default',
  style,
}: TypewriterProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const [letterCounts] = useState(lines.map(countLetters))
  const [step, setStep] = useState(FIRST_STEP)

  const plan = { letterCounts, isLooping }
  const isLineTyped = step.letterCount == letterCounts[step.lineIndex]
  const isStandingStill = isMotionReduced || isLastStep(step, plan)
  const isAtEnd = isStandingStill && isLooping == false
  const pauseMilliseconds = pickPause({ step, plan, lettersPerSecond })

  const typeOnFrom = useEffectEvent(function typeOnFrom(
    lastStep: TypingStep,
    passedMilliseconds: number,
  ) {
    setStep(
      typeFor({ step: lastStep, plan, lettersPerSecond, passedMilliseconds }),
    )
  })

  useEffect(
    function typeNextLetter() {
      if (isStandingStill) {
        return
      }

      const startedAt = Date.now()

      const nextLetter = setTimeout(function showNextLetters() {
        typeOnFrom(step, Date.now() - startedAt)
      }, pauseMilliseconds)

      return function stopTyping() {
        clearTimeout(nextLetter)
      }
    },
    [isStandingStill, pauseMilliseconds, step],
  )

  const tellTheEnd = useEffectEvent(function tellTheEnd() {
    if (onFinish != null) {
      onFinish()
    }
  })

  useEffect(
    function endOnce() {
      if (isAtEnd) {
        tellTheEnd()
      }
    },
    [isAtEnd],
  )

  function showLine(line: string, lineIndex: number) {
    const isCurrentLine = lineIndex == step.lineIndex

    return (
      <View
        key={`${lineIndex} ${line}`}
        style={isLooping && styles.lineInOnePlace}
      >
        <TypedLine
          hasCaret={isCurrentLine && isStandingStill == false}
          isCaretBlinking={isLineTyped}
          letterCount={countShownLetters({
            step,
            plan,
            lineIndex,
            isMotionReduced,
          })}
          line={line}
          size={size}
          variant={variant}
        />
      </View>
    )
  }

  return (
    <View style={[styles.frame, style]}>
      <View aria-hidden style={pickLinesLook(isLooping, styles)}>
        {lines.map(showLine)}
      </View>

      <View style={styles.spokenFrame}>
        <Text style={[pickLetters(size, styles), styles.untypedLetters]}>
          {lines.join('\n')}
        </Text>
      </View>
    </View>
  )
}

function TypedLine({
  line,
  letterCount,
  hasCaret,
  isCaretBlinking,
  size,
  variant,
}: TypedLineProps) {
  const styles = useStyles(createStyles)
  const letters = Array.from(line)
  const typedLetters = letters.slice(0, letterCount).join('')
  const untypedLetters = letters.slice(letterCount).join('')

  // The letters to come are there without a colour. They hold the place, so a
  // word never jumps to the next line while it is typed.
  return (
    <Text style={[pickLetters(size, styles), pickInk(variant, styles)]}>
      {typedLetters}
      {hasCaret && <Caret isBlinking={isCaretBlinking} />}
      {hasCaret == false && <Text>{CARET_SPACE}</Text>}
      <Text style={styles.untypedLetters}>{untypedLetters}</Text>
    </Text>
  )
}

function Caret({ isBlinking }: CaretProps) {
  const styles = useStyles(createStyles)
  const [isDark, setIsDark] = useState(false)

  useEffect(
    function blinkWhileWaiting() {
      if (isBlinking == false) {
        return
      }

      const blinking = setInterval(function switchLight() {
        setIsDark(function turnOver(wasDark) {
          return wasDark == false
        })
      }, BLINK_MILLISECONDS)

      return function stopBlinking() {
        clearInterval(blinking)
        setIsDark(false)
      }
    },
    [isBlinking],
  )

  if (isDark) {
    return <Text>{CARET_SPACE}</Text>
  }

  return <Text style={styles.caret}>{CARET_SPACE}</Text>
}

const FIRST_STEP: TypingStep = {
  lineIndex: 0,
  letterCount: 0,
  isErasing: false,
}

// A hair space with a colour behind it draws a thin caret inside a sentence on
// every platform. The word joiners around it keep the word on one line.
const CARET_SPACE = '\u2060\u200a\u2060'

const BLINK_MILLISECONDS = 530
const READING_MILLISECONDS = 1800
const NEXT_LINE_MILLISECONDS = 320
const ERASING_SPEED = 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    lines: {
      gap: design.actionGap,
      userSelect: 'none',
    },
    linesInOnePlace: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      userSelect: 'none',
    },
    // Every line lies on the one before, so the highest one makes the space.
    lineInOnePlace: {
      width: '100%',
      flexShrink: 0,
      marginEnd: '-100%',
    },
    spokenFrame: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
    },
    lettersSmall: {
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.5,
    },
    lettersMedium: {
      fontSize: design.bodySize,
      lineHeight: design.bodySize * 1.5,
    },
    lettersLarge: {
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.6,
      lineHeight: design.pageTitleSize * 1.25,
    },
    defaultInk: {
      color: design.foreground,
    },
    mutedInk: {
      color: design.mutedForeground,
    },
    untypedLetters: {
      color: design.transparent,
    },
    caret: {
      backgroundColor: design.primaryInk,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickLinesLook(isLooping: boolean, styles: Styles) {
  if (isLooping) {
    return styles.linesInOnePlace
  }

  return styles.lines
}

function pickLetters(size: TypewriterSize, styles: Styles) {
  switch (size) {
    case 'sm':
      return styles.lettersSmall

    case 'md':
      return styles.lettersMedium

    case 'lg':
      return styles.lettersLarge
  }
}

function pickInk(variant: TypewriterVariant, styles: Styles) {
  switch (variant) {
    case 'default':
      return styles.defaultInk

    case 'muted':
      return styles.mutedInk
  }
}

function countLetters(line: string): number {
  return Array.from(line).length
}

export function isLastStep(step: TypingStep, plan: TypingPlan): boolean {
  if (plan.letterCounts.length == 0) {
    return true
  }

  if (plan.isLooping) {
    return false
  }

  const isLastLine = step.lineIndex == plan.letterCounts.length - 1

  return isLastLine && step.letterCount == plan.letterCounts[step.lineIndex]
}

export function moveOn(step: TypingStep, plan: TypingPlan): TypingStep {
  const nextLine = {
    lineIndex: (step.lineIndex + 1) % plan.letterCounts.length,
    letterCount: 0,
    isErasing: false,
  }

  if (step.isErasing && step.letterCount == 0) {
    return nextLine
  }

  if (step.isErasing) {
    return { ...step, letterCount: step.letterCount - 1 }
  }

  if (step.letterCount != plan.letterCounts[step.lineIndex]) {
    return { ...step, letterCount: step.letterCount + 1 }
  }

  if (plan.isLooping) {
    return { ...step, isErasing: true }
  }

  return nextLine
}

interface PauseChoice {
  step: TypingStep
  plan: TypingPlan
  lettersPerSecond: number
}

function pickPause({ step, plan, lettersPerSecond }: PauseChoice): number {
  const letterMilliseconds = 1000 / Math.max(lettersPerSecond, 1)

  if (step.isErasing) {
    return letterMilliseconds / ERASING_SPEED
  }

  const isLineTyped = step.letterCount == plan.letterCounts[step.lineIndex]

  if (isLineTyped && plan.isLooping) {
    return READING_MILLISECONDS
  }

  if (isLineTyped || step.letterCount == 0) {
    return NEXT_LINE_MILLISECONDS
  }

  return letterMilliseconds
}

interface TypingTime extends PauseChoice {
  passedMilliseconds: number
}

// A busy phone comes back late. Then every letter that is due by now appears at
// once, so a text doesn't take longer on a slow phone.
export function typeFor({
  step,
  plan,
  lettersPerSecond,
  passedMilliseconds,
}: TypingTime): TypingStep {
  let shownStep = moveOn(step, plan)
  let millisecondsLeft =
    passedMilliseconds - pickPause({ step, plan, lettersPerSecond })

  while (isLastStep(shownStep, plan) == false) {
    const pause = pickPause({ step: shownStep, plan, lettersPerSecond })

    if (pause > millisecondsLeft) {
      return shownStep
    }

    millisecondsLeft -= pause
    shownStep = moveOn(shownStep, plan)
  }

  return shownStep
}

interface LineOnScreen {
  step: TypingStep
  plan: TypingPlan
  lineIndex: number
  isMotionReduced: boolean
}

export function countShownLetters({
  step,
  plan,
  lineIndex,
  isMotionReduced,
}: LineOnScreen): number {
  const wholeLine = plan.letterCounts[lineIndex] ?? 0

  // Lines that share one place can't all stand still there, so the first does.
  if (isMotionReduced && plan.isLooping && lineIndex > 0) {
    return 0
  }

  if (isMotionReduced) {
    return wholeLine
  }

  if (lineIndex == step.lineIndex) {
    return step.letterCount
  }

  if (lineIndex < step.lineIndex && plan.isLooping == false) {
    return wholeLine
  }

  return 0
}

prepareStyles(createStyles)
