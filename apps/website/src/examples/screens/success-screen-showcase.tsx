import { useState } from 'react'
import { ScreenButton } from 'touchmade/parts/screen-button'
import { ScreenFrame } from 'touchmade/parts/screen-frame'
import { SuccessScreen } from 'touchmade/success-screen'

import copy from '@/copy/success-screen.json'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'
import { ScreenPhone } from '@/docs/stages/screen-phone'

export function SuccessScreenShowcase() {
  return (
    <ScreenPhone hint={copy.hint}>
      <BookingAClass />
    </ScreenPhone>
  )
}

function BookingAClass() {
  const [isPaying, setIsPaying] = useState(false)
  const [isBooked, setIsBooked] = useState(true)

  async function pay() {
    setIsPaying(true)
    await waitLikeANetwork()
    setIsPaying(false)
    setIsBooked(true)
  }

  function showClassAgain() {
    setIsBooked(false)
  }

  if (isBooked) {
    return (
      <SuccessScreen
        facts={copy.booked.facts}
        line={copy.booked.line}
        title={copy.booked.title}
        words={{ more: copy.booked.more }}
        onDone={showClassAgain}
        onMore={showClassAgain}
      />
    )
  }

  return (
    <ScreenFrame
      footer={
        <ScreenButton
          isWaiting={isPaying}
          label={copy.class.pay}
          onPress={pay}
        />
      }
      line={copy.class.line}
      title={copy.class.title}
    />
  )
}
