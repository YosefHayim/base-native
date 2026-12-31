// How a typewriter works. How it looks is in typewriter.tsx.
import { useEffect, useEffectEvent, useState } from 'react'
import {
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import {
  countShownLetters,
  isLastStep,
  pickPause,
  type TypingStep,
  typeFor,
} from './steps'

export type TypewriterSize = 'sm' | 'md' | 'lg'
export type TypewriterVariant = 'default' | 'muted'

export interface TypewriterProps {
  lines: readonly string[]
  loop?: boolean
  lettersPerSecond?: number
  onFinish?: () => void
  size?: TypewriterSize
  variant?: TypewriterVariant
  style?: StyleProp<ViewStyle>
}

interface TypedTextProps
  extends Omit<TypewriterProps, 'size' | 'variant' | 'style'> {
  style: StyleProp<ViewStyle>
  linesStyle: StyleProp<ViewStyle>
  // For each line while they take turns in one place.
  lineInOnePlaceStyle: StyleProp<ViewStyle>
  lettersStyle: StyleProp<TextStyle>
  untypedStyle: StyleProp<TextStyle>
  spokenStyle: StyleProp<ViewStyle>
  caretStyle: StyleProp<TextStyle>
}

interface TypedLineProps {
  line: string
  letterCount: number
  hasCaret: boolean
  isCaretBlinking: boolean
  lettersStyle: StyleProp<TextStyle>
  untypedStyle: StyleProp<TextStyle>
  caretStyle: StyleProp<TextStyle>
}

interface CaretProps {
  isBlinking: boolean
  style: StyleProp<TextStyle>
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

export function TypedText({ lines, ...typing }: TypedTextProps) {
  // Other words start from the first letter again.
  return <TypedLines key={lines.join('\n')} lines={lines} {...typing} />
}

function TypedLines({
  lines,
  loop: isLooping = false,
  lettersPerSecond = 28,
  onFinish,
  style,
  linesStyle,
  lineInOnePlaceStyle,
  lettersStyle,
  untypedStyle,
  spokenStyle,
  caretStyle,
}: TypedTextProps) {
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
    onFinish?.()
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
        style={isLooping && lineInOnePlaceStyle}
      >
        <TypedLine
          caretStyle={caretStyle}
          hasCaret={isCurrentLine && isStandingStill == false}
          isCaretBlinking={isLineTyped}
          letterCount={countShownLetters({
            step,
            plan,
            lineIndex,
            isMotionReduced,
          })}
          lettersStyle={lettersStyle}
          line={line}
          untypedStyle={untypedStyle}
        />
      </View>
    )
  }

  return (
    <View style={style}>
      <View aria-hidden style={linesStyle}>
        {lines.map(showLine)}
      </View>

      <View style={spokenStyle}>
        <Text style={[lettersStyle, untypedStyle]}>{lines.join('\n')}</Text>
      </View>
    </View>
  )
}

function TypedLine({
  line,
  letterCount,
  hasCaret,
  isCaretBlinking,
  lettersStyle,
  untypedStyle,
  caretStyle,
}: TypedLineProps) {
  const letters = Array.from(line)
  const typedLetters = letters.slice(0, letterCount).join('')
  const untypedLetters = letters.slice(letterCount).join('')

  // The letters to come are there without a colour. They hold the place, so a
  // word never jumps to the next line while it is typed.
  return (
    <Text style={lettersStyle}>
      {typedLetters}
      {hasCaret && <Caret isBlinking={isCaretBlinking} style={caretStyle} />}
      {hasCaret == false && <Text>{CARET_SPACE}</Text>}
      <Text style={untypedStyle}>{untypedLetters}</Text>
    </Text>
  )
}

function Caret({ isBlinking, style }: CaretProps) {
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

  return <Text style={style}>{CARET_SPACE}</Text>
}

function countLetters(line: string): number {
  return Array.from(line).length
}
