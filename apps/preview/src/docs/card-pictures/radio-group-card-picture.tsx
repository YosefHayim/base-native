import { RadioGroup, RadioGroupItem } from 'touchmade/radio-group'

import copy from '@/copy/radio-group.json'

export function RadioGroupCardPicture() {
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
