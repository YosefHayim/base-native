import { useState } from 'react'
import { ProblemScreen } from 'touchmade/problem-screen'

import copy from '@/copy/problem-screen.json'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'
import { ScreenPhone } from '@/docs/stages/screen-phone'

export function ProblemScreenShowcase() {
  return (
    <ScreenPhone hint={copy.hint}>
      <WeakConnection />
    </ScreenPhone>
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
