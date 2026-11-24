import {
  RadioGroup,
  RadioGroupItem,
  type RadioGroupOrientation,
} from 'base-native/radio-group'
import { useState } from 'react'

import copy from '@/copy/radio-group.json'

const RADIO_CHOICES = [copy.comfortable, copy.compact]

function showRadioChoice(choice: string) {
  return (
    <RadioGroupItem key={choice} value={choice}>
      {choice}
    </RadioGroupItem>
  )
}

interface RadioGroupPreviewProps {
  orientation?: RadioGroupOrientation
}

export function RadioGroupPreview({
  orientation = 'vertical',
}: RadioGroupPreviewProps) {
  const [pickedChoice, setPickedChoice] = useState(copy.comfortable)

  function handleChoiceChange(selected: string) {
    setPickedChoice(selected)
  }

  return (
    <RadioGroup
      orientation={orientation}
      value={pickedChoice}
      onValueChange={handleChoiceChange}
    >
      {RADIO_CHOICES.map(showRadioChoice)}
    </RadioGroup>
  )
}
