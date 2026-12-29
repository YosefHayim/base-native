import { useState } from 'react'
import { Checkbox } from 'touchmade/checkbox'

import { LabelledRow } from '../labelled-row'

export function CheckboxPiece() {
  const [isGift, setIsGift] = useState(false)

  return (
    <LabelledRow label="This is a gift">
      <Checkbox
        checked={isGift}
        label="This is a gift"
        onCheckedChange={setIsGift}
      />
    </LabelledRow>
  )
}
