import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/toggle-group.json'

export function ToggleGroupCardPicture() {
  return (
    <ToggleGroup
      defaultValue={copy.left}
      entrance="none"
      label={copy.sideLabel}
      type="single"
    >
      {toggleChoices.map(showToggleChoice)}
    </ToggleGroup>
  )
}

function showToggleChoice(choice: string) {
  return (
    <ToggleGroupItem key={choice} value={choice}>
      {choice}
    </ToggleGroupItem>
  )
}

const toggleChoices = [copy.left, copy.center, copy.right]
