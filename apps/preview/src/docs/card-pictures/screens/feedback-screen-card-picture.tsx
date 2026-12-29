import { FeedbackScreen } from 'touchmade/feedback-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'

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
