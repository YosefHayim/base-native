import { useState } from 'react'
import { Countdown } from 'touchmade/countdown'

import { LabelledPart } from '../labelled-part'

const FOUR_HOURS = 4 * 60 * 60 * 1000

export function CountdownPiece() {
  const [endsAt] = useState(function readEnd() {
    return Date.now() + FOUR_HOURS
  })

  return (
    <LabelledPart label="The sale ends in">
      <Countdown endsAt={endsAt} units={['hours', 'minutes', 'seconds']} />
    </LabelledPart>
  )
}
