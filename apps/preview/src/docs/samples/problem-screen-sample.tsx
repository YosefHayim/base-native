import { ProblemScreen } from 'base-native/problem-screen'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function ProblemScreenSample() {
  return (
    <ScreenSample>
      <ProblemScreen
        kind="not-found"
        onGoBack={exampleApp.opensAnotherScreen}
      />
    </ScreenSample>
  )
}
