import { useState } from 'react'
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
  type NativeSelectSize,
} from 'touchmade/native-select'

import copy from '@/copy/native-select.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface GroupedChoice {
  id: string
  label: string
}

interface NativeSelectExamplesProps {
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

export function NativeSelectExamples({
  size = 'md',
  disabled = false,
  invalid = false,
}: NativeSelectExamplesProps) {
  const [pickedChoice, setPickedChoice] = useState(copy.lemonChoice)
  const selectTile = readNativeSelectTile(disabled, invalid, size)

  function handleChoiceChange(selected: string) {
    setPickedChoice(selected)
  }

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.listNote} title={copy.listTitle}>
        <ExampleCase api={selectTile.api} name={selectTile.name} span="half">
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
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const GROUPED_CHOICES: readonly GroupedChoice[] = [
  { id: copy.lemonChoice, label: copy.lemonLabel },
  { id: copy.limeChoice, label: copy.limeLabel },
]
