import { ScreenButton } from 'base-native/screen-button'
import { ScreenFrame } from 'base-native/screen-frame'
import { SuccessScreen } from 'base-native/success-screen'
import { useState } from 'react'

import copy from '@/copy/success-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { waitLikeANetwork } from '@/docs/example-app'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { SuccessScreenPreview } from './success-screen-preview'

export function SuccessScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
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
