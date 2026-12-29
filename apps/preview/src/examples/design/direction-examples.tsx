import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
} from 'react-native'
import { design } from 'touchmade/design'
import {
  type Direction,
  DirectionProvider,
  useDirection,
} from 'touchmade/direction'
import copy from '@/copy/direction.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

export function DirectionExamples() {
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
    <ExampleBoard>
      <ExampleGroup note={copy.readingNote} title={copy.readingTitle}>
        <ExampleCase api={copy.readingApi} name={copy.readingName} span="half">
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
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const hairlineWidth = 1

const looks = StyleSheet.create({
  stack: {
    width: '100%',
    gap: design.dialogGap,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: design.actionGap,
  },
  choice: {
    minHeight: design.controlHeight,
    paddingHorizontal: design.buttonPaddingHorizontal,
    borderRadius: design.radiusMedium,
    borderWidth: hairlineWidth,
    borderColor: design.border,
    backgroundColor: design.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choicePicked: {
    backgroundColor: design.primary,
    borderColor: design.primary,
  },
  choiceLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
  choiceLabelPicked: {
    color: design.primaryForeground,
    fontSize: design.labelSize,
  },
  frame: {
    alignSelf: 'stretch',
    paddingVertical: design.buttonPaddingSmall,
    borderWidth: hairlineWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
  line: {
    width: '100%',
    paddingHorizontal: design.fieldPaddingHorizontal,
    color: design.foreground,
    fontSize: design.bodySize,
  },
  alignEnd: {
    textAlign: 'end',
  },
  alignStart: {
    textAlign: 'start',
  },
})
