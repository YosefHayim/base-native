// How bubble choice works. How it looks is in bubble-choice.tsx.
import { useMemo, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign, useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useGlide } from '../hooks/use-glide'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { Bubble } from './bubble-choice-bubble'
import { describeBubble, drawBubbles, mixBubbles } from './bubble-choice-places'
import {
  type BubbleChoiceWords,
  englishBubbleChoiceWords,
} from './bubble-choice-words'
import { pressOneOfSeveral } from './chip-group-rules'

export interface BubbleChoiceOption {
  value: string
  label: string
  disabled?: boolean
}

export interface BubbleChoiceProps {
  label: string
  choices: readonly BubbleChoiceOption[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (values: string[]) => void
  // How many can be picked at most.
  limit?: number
  // Without it the label is only heard, with a screen reader.
  showLabel?: boolean
  disabled?: boolean
  words?: SomeWords<BubbleChoiceWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface LimitWordsProps {
  count: number
  limit: number
  isRefused: boolean
  words: BubbleChoiceWords
  style: StyleProp<TextStyle>
  refusedStyle: StyleProp<TextStyle>
}

interface BubbleBoxProps {
  choices: readonly BubbleChoiceOption[]
  pickedValues: readonly string[]
  limit: number | null
  // Null until the box is measured. Until then it only keeps its room.
  width: number | null
  isDisabled: boolean
  onPress: (value: string) => void
}

// The box of a phone, so the page barely moves once the real width is known.
const USUAL_WIDTH = 340

export function useBubbleChoice({
  value,
  defaultValue = [],
  onValueChange,
  limit,
  words: passedWords,
}: BubbleChoiceProps) {
  const words = useWords('bubbleChoice', englishBubbleChoiceWords, passedWords)
  const vibrate = useVibration()
  const [pickedValues, changePickedValues] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [isRefused, setIsRefused] = useState(false)
  const [width, setWidth] = useState<number | null>(null)

  function pressBubble(pressedValue: string) {
    const nextValues = pressOneOfSeveral({
      chosenValues: pickedValues,
      pressedValue,
      limit: limit ?? null,
    })

    if (nextValues == null) {
      vibrate('warning')
      setIsRefused(true)
      return
    }

    vibrate('tick')
    setIsRefused(false)
    changePickedValues(nextValues)
  }

  function measureWidth({ nativeEvent }: LayoutChangeEvent) {
    setWidth(Math.floor(nativeEvent.layout.width))
  }

  return { words, pickedValues, isRefused, width, pressBubble, measureWidth }
}

export function LimitWords({
  count,
  limit,
  isRefused,
  words,
  style,
  refusedStyle,
}: LimitWordsProps) {
  let shownWords = words.chosenCount(count, limit)

  if (isRefused) {
    shownWords = words.limitReached(limit)
  }

  return (
    <>
      <Text style={[style, isRefused && refusedStyle]}>{shownWords}</Text>
      <Announcement words={shownWords} />
    </>
  )
}

export function BubbleBox({
  choices,
  pickedValues,
  limit,
  width: measuredWidth,
  isDisabled,
  onPress,
}: BubbleBoxProps) {
  const { labelSize } = useDesign()
  const width = measuredWidth ?? USUAL_WIDTH

  const bubbleLooks = useMemo(
    function describeChoices() {
      return choices.map(function describeChoice({ label }) {
        return describeBubble(label, labelSize)
      })
    },
    [choices, labelSize],
  )

  const target = useMemo(
    function drawTarget() {
      return drawBubbles({
        width,
        restingRadii: bubbleLooks.map(function readRadius({ radius }) {
          return radius
        }),
        isPicked: choices.map(function isPicked({ value }) {
          return pickedValues.includes(value)
        }),
        limit,
      })
    },
    [bubbleLooks, choices, limit, pickedValues, width],
  )

  const glidingDrawing = useGlide({ start: target, target, mix: mixBubbles })
  let drawing = target

  if (glidingDrawing.width == width) {
    drawing = glidingDrawing
  }

  const isFull = limit != null && pickedValues.length >= limit

  return (
    <View
      style={[
        { height: target.height },
        measuredWidth == null && styles.unseen,
      ]}
    >
      {choices.map(function drawChoice(choice, choiceNumber) {
        const isPicked = pickedValues.includes(choice.value)
        const place =
          drawing.bubbles[choiceNumber] ?? target.bubbles[choiceNumber]
        const look = bubbleLooks[choiceNumber]

        if (place == null || look == null) {
          return null
        }

        function handlePress() {
          onPress(choice.value)
        }

        return (
          <Bubble
            fontSize={look.fontSize}
            lineCount={look.lineCount}
            isDisabled={isDisabled || choice.disabled == true}
            isMuted={isFull && isPicked == false}
            isPicked={isPicked}
            key={choice.value}
            label={choice.label}
            place={place}
            swayNumber={choiceNumber}
            onPress={handlePress}
          />
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  unseen: {
    opacity: 0,
  },
})
