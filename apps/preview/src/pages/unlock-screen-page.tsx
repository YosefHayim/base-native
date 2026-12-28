import { useState } from 'react'
import { UnlockScreen } from 'touchmade/unlock-screen'

import copy from '@/copy/unlock-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { exampleApp, waitLikeANetwork } from '@/docs/example-app'
import { giveFace } from '@/docs/example-people'
import { unlockScreenPlayground } from '@/docs/playgrounds/unlock-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { UnlockScreenPreview } from './unlock-screen-preview'

export function UnlockScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={unlockScreenPlayground}
      previewPath="/preview/unlock-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('UnlockWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <LockedApp />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <UnlockScreenPreview />
    </ComponentPage>
  )
}

const OPEN_MILLISECONDS = 2000

// Locks again after a moment, so the next person can try it too.
function LockedApp() {
  const [visitNumber, setVisitNumber] = useState(1)

  function lockAgain() {
    setVisitNumber(visitNumber + 1)
  }

  async function checkPin(pin: string) {
    await waitLikeANetwork()

    if (pin != copy.rightPin) {
      return { message: copy.wrongPin }
    }

    setTimeout(lockAgain, OPEN_MILLISECONDS)

    return undefined
  }

  return (
    <UnlockScreen
      key={visitNumber}
      kind="pin"
      person={giveFace({ name: copy.person })}
      onNotMe={exampleApp.opensAnotherScreen}
      onUnlock={checkPin}
      onUsePassword={exampleApp.opensAnotherScreen}
    />
  )
}
