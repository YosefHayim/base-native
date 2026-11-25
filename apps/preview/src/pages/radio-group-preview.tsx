import {
  RadioGroup,
  RadioGroupItem,
  type RadioGroupOrientation,
} from 'base-native/radio-group'
import { useState } from 'react'
import copy from '@/copy/radio-group.json'
import {
  SampleBoard,
  SampleCase,
  SampleGroup,
  type SampleSpan,
} from '@/docs/sample-case'

const VERTICAL_GROUP: RadioGroupOrientation = 'vertical'
const HORIZONTAL_GROUP: RadioGroupOrientation = 'horizontal'

const RADIO_CHOICES = [copy.comfortable, copy.compact]

interface RadioCase {
  api: string
  name: string
  orientation: RadioGroupOrientation
  span: SampleSpan
}

interface RadioGroupPreviewProps {
  orientation?: RadioGroupOrientation
}

const VERTICAL_CASE: RadioCase = {
  api: copy.verticalApi,
  name: copy.verticalName,
  orientation: VERTICAL_GROUP,
  span: 'third',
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

function pickRadioCase(orientation: RadioGroupOrientation): RadioCase {
  const isHorizontal = orientation == HORIZONTAL_GROUP

  if (isHorizontal) {
    return HORIZONTAL_CASE
  }

  return VERTICAL_CASE
}

export function RadioGroupPreview({
  orientation = VERTICAL_GROUP,
}: RadioGroupPreviewProps) {
  const [pickedChoice, setPickedChoice] = useState(copy.comfortable)
  const radioCase = pickRadioCase(orientation)

  function handleChoiceChange(selected: string) {
    setPickedChoice(selected)
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.choiceNote} title={copy.choiceTitle}>
        <SampleCase
          api={radioCase.api}
          name={radioCase.name}
          span={radioCase.span}
        >
          <RadioGroup
            entrance="none"
            orientation={orientation}
            value={pickedChoice}
            onValueChange={handleChoiceChange}
          >
            {RADIO_CHOICES.map(showRadioChoice)}
          </RadioGroup>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
