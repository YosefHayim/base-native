import { ProblemScreen } from 'base-native/problem-screen'

import copy from '@/copy/problem-screen.json'

import { exampleApp, listAnswers } from '../example-app'
import { createPlayground } from '../playground-section/playground'

const refuseRetry = exampleApp.saysNo({ message: copy.notReady })

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const problemScreenPlayground = createPlayground({
  control: ProblemScreen,
  apiRows: copy.api,
  importsByPath: { 'base-native/problem-screen': { ProblemScreen } },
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
