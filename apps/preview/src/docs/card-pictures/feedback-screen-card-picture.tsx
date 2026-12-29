import { FeedbackScreen } from 'touchmade/feedback-screen'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

export function FeedbackScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <FeedbackScreen
        onClose={exampleApp.opensAnotherScreen}
        onSend={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
