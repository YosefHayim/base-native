import { ProblemScreen } from 'touchmade/problem-screen'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

export function ProblemScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <ProblemScreen
        kind="not-found"
        onGoBack={exampleApp.opensAnotherScreen}
      />
    </ScreenCardPicture>
  )
}
