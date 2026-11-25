import { RadioGroup, RadioGroupItem } from 'base-native/radio-group'

import copy from '@/copy/radio-group.json'

export function RadioGroupSample() {
  return (
    <RadioGroup defaultValue={copy.comfortable} entrance="none">
      {radioChoices.map(showRadioChoice)}
    </RadioGroup>
  )
}

function showRadioChoice(choice: string) {
  return (
    <RadioGroupItem key={choice} value={choice}>
      {choice}
    </RadioGroupItem>
  )
}

const radioChoices = [copy.comfortable, copy.compact]
