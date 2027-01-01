import { useState } from 'react'
import { ProblemScreen } from 'touchmade/problem-screen'

import copy from '@/copy/problem-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const MAINTENANCE_MINUTES = 40
const MILLISECONDS_IN_A_MINUTE = 60_000

const tryAgain: ScreenStep[] = [{ press: 'Try again' }]

function pickMinutesFromNow(minutes: number) {
  return new Date(Date.now() + minutes * MILLISECONDS_IN_A_MINUTE)
}

export function ProblemScreenExamples() {
  const [backAt] = useState(function pickBackAt() {
    return pickMinutesFromNow(MAINTENANCE_MINUTES)
  })

  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.offlineLine}
        name={copy.states.offline}
        steps={tryAgain}
      >
        <ProblemScreen kind="offline" onRetry={exampleApp.losesConnection} />
      </ScreenState>
      <ScreenState
        line={copy.states.fixedLine}
        name={copy.states.fixed}
        steps={tryAgain}
      >
        <ProblemScreen
          kind="offline"
          onDone={exampleApp.opensAnotherScreen}
          onRetry={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.maintenanceLine}
        name={copy.states.maintenance}
      >
        <ProblemScreen
          backAt={backAt}
          kind="maintenance"
          onRetry={exampleApp.losesConnection}
        />
      </ScreenState>
      <ScreenState line={copy.states.brokenLine} name={copy.states.broken}>
        <ProblemScreen
          kind="broken"
          reference={copy.reference}
          onGoBack={exampleApp.opensAnotherScreen}
          onReport={exampleApp.opensAnotherScreen}
          onRetry={exampleApp.losesConnection}
        />
      </ScreenState>
      <ScreenState line={copy.states.updateLine} name={copy.states.update}>
        <ProblemScreen kind="update" onUpdate={exampleApp.opensAnotherScreen} />
      </ScreenState>
      <ScreenState line={copy.states.notFoundLine} name={copy.states.notFound}>
        <ProblemScreen
          kind="not-found"
          onGoBack={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
    </ScreenStates>
  )
}
