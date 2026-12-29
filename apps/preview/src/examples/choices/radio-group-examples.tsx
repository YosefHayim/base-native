import { useState } from 'react'
import {
  RadioGroup,
  RadioGroupItem,
  type RadioGroupOrientation,
} from 'touchmade/radio-group'
import copy from '@/copy/radio-group.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
  type ExampleSpan,
} from '@/docs/component-page/example-case'

const VERTICAL_GROUP: RadioGroupOrientation = 'vertical'
const HORIZONTAL_GROUP: RadioGroupOrientation = 'horizontal'

const RADIO_CHOICES = [copy.comfortable, copy.compact]

interface RadioCase {
  api: string
  name: string
  orientation: RadioGroupOrientation
  span: ExampleSpan
}

interface RadioGroupExamplesProps {
  orientation?: RadioGroupOrientation
}

const VERTICAL_CASE: RadioCase = {
  api: copy.verticalApi,
  name: copy.verticalName,
  orientation: VERTICAL_GROUP,
  span: 'half',
}

const HORIZONTAL_CASE: RadioCase = {
  api: copy.horizontalApi,
  name: copy.horizontalName,
  orientation: HORIZONTAL_GROUP,
  span: 'half',
}

function showRadioChoice(choice: string) {
  return (
    <RadioGroupItem key={choice} value={choice}>
      {choice}
    </RadioGroupItem>
  )
}

function listRadioCases(
  orientation: RadioGroupOrientation | undefined,
): readonly RadioCase[] {
  if (orientation == HORIZONTAL_GROUP) {
    return [HORIZONTAL_CASE]
  }

  if (orientation == VERTICAL_GROUP) {
    return [VERTICAL_CASE]
  }

  return [VERTICAL_CASE, HORIZONTAL_CASE]
}

export function RadioGroupExamples({ orientation }: RadioGroupExamplesProps) {
  const radioCases = listRadioCases(orientation)

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.choiceNote} title={copy.choiceTitle}>
        {radioCases.map(function showCase(radioCase) {
          return <RadioExample key={radioCase.name} radioCase={radioCase} />
        })}
      </ExampleGroup>
    </ExampleBoard>
  )
}

function RadioExample({ radioCase }: { radioCase: RadioCase }) {
  const [pickedChoice, setPickedChoice] = useState(copy.comfortable)

  return (
    <ExampleCase
      api={radioCase.api}
      name={radioCase.name}
      span={radioCase.span}
    >
      <RadioGroup
        entrance="none"
        orientation={radioCase.orientation}
        value={pickedChoice}
        onValueChange={setPickedChoice}
      >
        {RADIO_CHOICES.map(showRadioChoice)}
      </RadioGroup>
    </ExampleCase>
  )
}
