import { useState } from 'react'
import { ScreenButton } from 'touchmade/screen-button'
import { ScreenFrame } from 'touchmade/screen-frame'
import { SuccessScreen } from 'touchmade/success-screen'

import copy from '@/copy/success-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { waitLikeANetwork } from '@/docs/example-app'
import { successScreenPlayground } from '@/docs/playgrounds/success-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { SuccessScreenPreview } from './success-screen-preview'

export function SuccessScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={successScreenPlayground}
      previewPath="/preview/success-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('SuccessWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <BookingAClass />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <SuccessScreenPreview />
    </ComponentPage>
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
