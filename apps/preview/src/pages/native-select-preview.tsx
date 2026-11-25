import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
  type NativeSelectSize,
} from 'base-native/native-select'
import { useState } from 'react'

import copy from '@/copy/native-select.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface GroupedChoice {
  id: string
  label: string
}

interface NativeSelectPreviewProps {
  size?: NativeSelectSize
  disabled?: boolean
  invalid?: boolean
}

interface NativeSelectTileCopy {
  api: string
  name: string
}

function showGroupedChoice(choice: GroupedChoice) {
  return (
    <NativeSelectOption key={choice.id} value={choice.id}>
      {choice.label}
    </NativeSelectOption>
  )
}

function readNativeSelectTile(
  disabled: boolean,
  invalid: boolean,
  size: NativeSelectSize,
): NativeSelectTileCopy {
  const isDisabled = disabled

  if (isDisabled) {
    return { api: copy.disabledApi, name: copy.disabledName }
  }

  const isInvalid = invalid

  if (isInvalid) {
    return { api: copy.invalidApi, name: copy.invalidName }
  }

  const isSmall = size == 'sm'

  if (isSmall) {
    return { api: copy.smallApi, name: copy.smallName }
  }

  return { api: copy.defaultApi, name: copy.defaultName }
}

export function NativeSelectPreview({
  size = 'default',
  disabled = false,
  invalid = false,
}: NativeSelectPreviewProps) {
  const [pickedChoice, setPickedChoice] = useState(copy.lemonChoice)
  const selectTile = readNativeSelectTile(disabled, invalid, size)

  function handleChoiceChange(selected: string) {
    setPickedChoice(selected)
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.listNote} title={copy.listTitle}>
        <SampleCase api={selectTile.api} name={selectTile.name} span="half">
          <NativeSelect
            disabled={disabled}
            entrance="none"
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const GROUPED_CHOICES: readonly GroupedChoice[] = [
  { id: copy.lemonChoice, label: copy.lemonLabel },
  { id: copy.limeChoice, label: copy.limeLabel },
]
