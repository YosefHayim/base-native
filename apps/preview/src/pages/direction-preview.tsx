import {
  type Direction,
  DirectionProvider,
  useDirection,
} from 'base-native/direction'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
} from 'react-native'
import copy from '@/copy/direction.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface DirectionChoice {
  id: Direction
  label: string
}

interface DirectionChoiceButtonProps {
  choice: DirectionChoice
  pickedDirection: Direction
  onPick: (direction: Direction) => void
}

const STARTING_DIRECTION: Direction = 'rtl'

const DIRECTION_CHOICES: readonly DirectionChoice[] = [
  { id: STARTING_DIRECTION, label: copy.rightToLeft },
  { id: 'ltr', label: copy.leftToRight },
]

function pickLineAlign(direction: Direction): StyleProp<TextStyle> {
  switch (direction) {
    case 'rtl':
      return [looks.line, looks.alignEnd]

    case 'ltr':
      return [looks.line, looks.alignStart]
  }
}

function pickChoiceLook(isPicked: boolean) {
  const isChoicePicked = isPicked

  if (isChoicePicked) {
    return [looks.choice, looks.choicePicked]
  }

  return looks.choice
}

function pickChoiceLabelLook(isPicked: boolean) {
  const isChoicePicked = isPicked

  if (isChoicePicked) {
    return looks.choiceLabelPicked
  }

  return looks.choiceLabel
}

function DirectionLine() {
  const direction = useDirection()
  const lineLook = pickLineAlign(direction)

  return <Text style={lineLook}>{copy.sampleLine}</Text>
}

function DirectionChoiceButton({
  choice,
  pickedDirection,
  onPick,
}: DirectionChoiceButtonProps) {
  const isPicked = choice.id == pickedDirection
  const chosenLook = pickChoiceLook(isPicked)
  const chosenLabelLook = pickChoiceLabelLook(isPicked)

  function handlePickPress() {
    onPick(choice.id)
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isPicked }}
      onPress={handlePickPress}
      style={chosenLook}
    >
      <Text style={chosenLabelLook}>{choice.label}</Text>
    </Pressable>
  )
}

export function DirectionPreview() {
  const [pickedDirection, setPickedDirection] = useState(STARTING_DIRECTION)

  function pickDirection(direction: Direction) {
    setPickedDirection(direction)
  }

  function showDirectionChoice(choice: DirectionChoice) {
    return (
      <DirectionChoiceButton
        key={choice.id}
        choice={choice}
        onPick={pickDirection}
        pickedDirection={pickedDirection}
      />
    )
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.readingNote} title={copy.readingTitle}>
        <SampleCase api={copy.readingApi} name={copy.readingName} span="half">
          <View style={looks.stack}>
            <View style={looks.choices}>
              {DIRECTION_CHOICES.map(showDirectionChoice)}
            </View>

            <DirectionProvider
              direction={pickedDirection}
              entrance="none"
              style={looks.frame}
            >
              <DirectionLine />
            </DirectionProvider>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const hairlineWidth = 1

const looks = StyleSheet.create({
  stack: {
    width: '100%',
    gap: theme.dialogGap,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  choice: {
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    borderWidth: hairlineWidth,
    borderColor: theme.border,
    backgroundColor: theme.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choicePicked: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  choiceLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  choiceLabelPicked: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
  },
  frame: {
    alignSelf: 'stretch',
    paddingVertical: theme.buttonPaddingSmall,
    borderWidth: hairlineWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  line: {
    width: '100%',
    paddingHorizontal: theme.fieldPaddingHorizontal,
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
  alignEnd: {
    textAlign: 'end',
  },
  alignStart: {
    textAlign: 'start',
  },
})
