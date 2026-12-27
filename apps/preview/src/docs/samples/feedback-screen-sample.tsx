import { FeedbackScreen } from 'base-native/feedback-screen'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function FeedbackScreenSample() {
  return (
    <ScreenSample>
      <FeedbackScreen
        onClose={exampleApp.opensAnotherScreen}
        onSend={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
