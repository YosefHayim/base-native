import { FeedbackScreen } from 'touchmade/feedback-screen'

import { sendFeedback } from '../data/feedback-screen'
import type { KitScreenProps } from '../kit-types'

export function FeedbackPage({ insets, goBack }: KitScreenProps) {
  return (
    <FeedbackScreen
      insets={insets}
      onClose={goBack}
      onDone={goBack}
      onSend={sendFeedback}
    />
  )
}
