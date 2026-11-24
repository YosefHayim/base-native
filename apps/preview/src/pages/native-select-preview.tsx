import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
  type NativeSelectSize,
} from 'base-native/native-select'
import { useState } from 'react'

import copy from '@/copy/native-select.json'

interface GroupedChoice {
  id: string
  label: string
}

const GROUPED_CHOICES: readonly GroupedChoice[] = [
  { id: copy.lemonChoice, label: copy.lemonLabel },
  { id: copy.limeChoice, label: copy.limeLabel },
]

function showGroupedChoice(choice: GroupedChoice) {
  return (
    <NativeSelectOption key={choice.id} value={choice.id}>
      {choice.label}
    </NativeSelectOption>
  )
}

interface NativeSelectPreviewProps {
  size?: NativeSelectSize
  disabled?: boolean
  invalid?: boolean
}

export function NativeSelectPreview({
  size = 'default',
  disabled = false,
  invalid = false,
}: NativeSelectPreviewProps) {
  const [pickedChoice, setPickedChoice] = useState(copy.lemonChoice)

  function handleChoiceChange(selected: string) {
    setPickedChoice(selected)
  }

  return (
    <NativeSelect
      disabled={disabled}
      invalid={invalid}
      size={size}
      value={pickedChoice}
      onValueChange={handleChoiceChange}
    >
      <NativeSelectOptGroup label={copy.groupLabel}>
        {GROUPED_CHOICES.map(showGroupedChoice)}
      </NativeSelectOptGroup>

      <NativeSelectOption value={copy.appleChoice}>
        {copy.appleLabel}
      </NativeSelectOption>
    </NativeSelect>
  )
}
