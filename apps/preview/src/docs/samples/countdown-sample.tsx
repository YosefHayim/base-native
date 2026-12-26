import { Countdown } from 'base-native/countdown'
import { useState } from 'react'

export function CountdownSample() {
  const [endsAt] = useState(function readSaleEnd() {
    return Date.now() + SALE_LENGTH
  })

  return (
    <Countdown
      endsAt={endsAt}
      entrance="none"
      units={['hours', 'minutes', 'seconds']}
    />
  )
}

const SALE_LENGTH = 15_308_000
