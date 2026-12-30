import { useMemo, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useGlide } from '../hooks/use-glide'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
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

interface BubbleChoiceProps {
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

export function BubbleChoice({
  label,
  choices,
  value,
  defaultValue = [],
  onValueChange,
  limit,
  showLabel = true,
  disabled = false,
  words: passedWords,
  style,
  entrance,
}: BubbleChoiceProps) {
  const styles = useStyles(createStyles)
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

  return (
    <Entrance preset={entrance} style={[styles.group, style]}>
      {(showLabel || limit != null) && (
        <View style={styles.heading}>
          {showLabel && <Text style={styles.label}>{label}</Text>}

          {limit != null && (
            <LimitWords
              count={pickedValues.length}
              isRefused={isRefused}
              limit={limit}
              words={words}
            />
          )}
        </View>
      )}

      <View
        aria-label={label}
        onLayout={measureWidth}
        role="group"
        style={styles.box}
      >
        <BubbleBox
          choices={choices}
          isDisabled={disabled}
          isMeasured={width != null}
          limit={limit ?? null}
          pickedValues={pickedValues}
          width={width ?? USUAL_WIDTH}
          onPress={pressBubble}
        />
      </View>
    </Entrance>
  )
}

interface LimitWordsProps {
  count: number
  limit: number
  isRefused: boolean
  words: BubbleChoiceWords
}

function LimitWords({ count, limit, isRefused, words }: LimitWordsProps) {
  const styles = useStyles(createStyles)
  let shownWords = words.chosenCount(count, limit)

  if (isRefused) {
    shownWords = words.limitReached(limit)
  }

  return (
    <>
      <Text style={[styles.limit, isRefused && styles.refusal]}>
        {shownWords}
      </Text>
      <Announcement words={shownWords} />
    </>
  )
}

interface BubbleBoxProps {
  choices: readonly BubbleChoiceOption[]
  pickedValues: readonly string[]
  limit: number | null
  width: number
  // Until then the box only keeps its room.
  isMeasured: boolean
  isDisabled: boolean
  onPress: (value: string) => void
}

function BubbleBox({
  choices,
  pickedValues,
  limit,
  width,
  isMeasured,
  isDisabled,
  onPress,
}: BubbleBoxProps) {
  const styles = useStyles(createStyles)
  const { labelSize } = useDesign()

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
      style={[{ height: target.height }, isMeasured == false && styles.unseen]}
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

// The box of a phone, so the page barely moves once the real width is known.
const USUAL_WIDTH = 340

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    group: {
      width: '100%',
      gap: design.actionGap,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: design.dialogGap,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    limit: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    refusal: {
      color: design.foreground,
      fontWeight: '500',
    },
    box: {
      width: '100%',
    },
    unseen: {
      opacity: 0,
    },
  })

  return styles
}

prepareStyles(createStyles)
