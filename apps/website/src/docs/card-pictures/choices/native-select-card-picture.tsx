import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from 'touchmade/native-select'

import copy from '@/copy/native-select.json'

interface GroupedChoice {
  id: string
  label: string
}

export function NativeSelectCardPicture() {
  return (
    <NativeSelect defaultValue={copy.lemonChoice} entrance="none">
      <NativeSelectOptGroup label={copy.groupLabel}>
        {groupedChoices.map(showGroupedChoice)}
      </NativeSelectOptGroup>

      <NativeSelectOption value={copy.appleChoice}>
        {copy.appleLabel}
      </NativeSelectOption>
    </NativeSelect>
  )
}

function showGroupedChoice(choice: GroupedChoice) {
  return (
    <NativeSelectOption key={choice.id} value={choice.id}>
      {choice.label}
    </NativeSelectOption>
  )
}

const groupedChoices: readonly GroupedChoice[] = [
  { id: copy.lemonChoice, label: copy.lemonLabel },
  { id: copy.limeChoice, label: copy.limeLabel },
]
