import { useState } from 'react'
import { Switch } from 'touchmade/switch'

import { LabelledRow } from '../labelled-row'

export function SwitchPiece() {
  const [isReminding, setIsReminding] = useState(true)

  return (
    <LabelledRow label="Remind me">
      <Switch
        checked={isReminding}
        label="Remind me"
        onCheckedChange={setIsReminding}
      />
    </LabelledRow>
  )
}
