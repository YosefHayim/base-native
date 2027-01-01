import { Toggle } from 'touchmade/toggle'

import copy from './words.json'

export function ToggleCardPicture() {
  return (
    <Toggle defaultPressed entrance="none" variant="outline">
      {copy.controlledLabel}
    </Toggle>
  )
}
