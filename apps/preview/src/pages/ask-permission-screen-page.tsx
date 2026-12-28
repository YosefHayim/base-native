import { useState } from 'react'
import { AskPermissionScreen } from 'touchmade/ask-permission-screen'

import copy from '@/copy/ask-permission-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { waitLikeANetwork } from '@/docs/example-app'
import { askPermissionScreenPlayground } from '@/docs/playgrounds/ask-permission-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import {
  AskPermissionScreenPreview,
  KilnWeek,
} from './ask-permission-screen-preview'

export function AskPermissionScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={askPermissionScreenPlayground}
      previewPath="/preview/ask-permission-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('AskPermissionWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <PhoneThatSaidNo />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <AskPermissionScreenPreview />
    </ComponentPage>
  )
}

function PhoneThatSaidNo() {
  const [isBlocked, setIsBlocked] = useState(false)
  const { title, line, settingsSteps } = copy.notifications

  async function askThePhone() {
    await waitLikeANetwork()
    setIsBlocked(true)
  }

  function startOver() {
    setIsBlocked(false)
  }

  return (
    <AskPermissionScreen
      example={<KilnWeek />}
      blocked={isBlocked}
      line={line}
      permission="notifications"
      settingsSteps={settingsSteps}
      title={title}
      onAllow={askThePhone}
      onGoWithout={startOver}
      onOpenSettings={startOver}
    />
  )
}
