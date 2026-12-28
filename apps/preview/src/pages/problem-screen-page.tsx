import { useState } from 'react'
import { ProblemScreen } from 'touchmade/problem-screen'

import copy from '@/copy/problem-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { waitLikeANetwork } from '@/docs/example-app'
import { problemScreenPlayground } from '@/docs/playgrounds/problem-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { ProblemScreenPreview } from './problem-screen-preview'

export function ProblemScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={problemScreenPlayground}
      previewPath="/preview/problem-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('ProblemWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <WeakConnection />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <ProblemScreenPreview />
    </ComponentPage>
  )
}

// The first try finds no network, the second one does. Then it starts again.
function WeakConnection() {
  const [visit, setVisit] = useState(1)
  const [hasFailedOnce, setHasFailedOnce] = useState(false)

  async function checkConnection() {
    await waitLikeANetwork()

    if (hasFailedOnce == false) {
      setHasFailedOnce(true)

      throw new Error('Network request failed')
    }
  }

  function loseConnectionAgain() {
    setHasFailedOnce(false)
    setVisit(visit + 1)
  }

  return (
    <ProblemScreen
      key={visit}
      kind="offline"
      onDone={loseConnectionAgain}
      onRetry={checkConnection}
    />
  )
}
