import { useState } from 'react'

import { firstStay } from '@/home/first-stay'
import { StayScreen } from '@/home/stay-screen'

export function CalendarShowcase() {
  const [stay, setStay] = useState(firstStay)

  return <StayScreen stay={stay} onStayChange={setStay} />
}
