import { ProblemScreen } from 'touchmade/problem-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'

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
