import { Toggle } from 'touchmade/toggle'

import copy from '@/copy/toggle.json'

export function ToggleCardPicture() {
  return (
    <Toggle defaultPressed entrance="none" variant="outline">
      {copy.controlledLabel}
    </Toggle>
  )
}
