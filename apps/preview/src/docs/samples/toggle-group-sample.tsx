import { theme } from 'base-native/theme'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'

import copy from '@/copy/toggle-group.json'

import { FittedSample } from './sample-frame'

export function ToggleGroupSample() {
  return (
    <FittedSample
      sampleHeight={toggleSampleHeight}
      sampleWidth={toggleSampleWidth}
    >
      <ToggleGroup defaultValue={copy.left} entrance="none" type="single">
        {toggleChoices.map(showToggleChoice)}
      </ToggleGroup>
    </FittedSample>
  )
}

const toggleChoiceCount = 3
const toggleLetterCount =
  copy.left.length + copy.center.length + copy.right.length
const toggleChoicePadding = theme.buttonPaddingHorizontal * 2
const toggleSampleWidth =
  toggleLetterCount * theme.labelSize + toggleChoiceCount * toggleChoicePadding
const toggleSampleHeight = theme.controlHeight

function showToggleChoice(choice: string) {
  return (
    <ToggleGroupItem key={choice} value={choice}>
      {choice}
    </ToggleGroupItem>
  )
}

const toggleChoices = [copy.left, copy.center, copy.right]
