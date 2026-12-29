import { ProblemScreen } from 'touchmade/problem-screen'

import copy from '@/copy/problem-screen.json'

import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'

const refuseRetry = exampleApp.saysNo({ message: copy.notReady })

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const problemScreenPlayground = createPlayground({
  control: ProblemScreen,
  apiRows: copy.api,
  importsByPath: { 'touchmade/problem-screen': { ProblemScreen } },
  isScreen: true,
  start: (
    <ProblemScreen
      kind="broken"
      reference={copy.reference}
      onGoBack={exampleApp.opensAnotherScreen}
      onRetry={exampleApp.losesConnection}
      onUpdate={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    onRetry: { type: 'examples', examples: listAnswers(refuseRetry) },
    onUpdate: opensScreen,
    onGoBack: opensScreen,
    onReport: opensScreen,
    onDone: opensScreen,
  },
})
