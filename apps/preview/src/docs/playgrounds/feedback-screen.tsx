import { FeedbackScreen } from 'touchmade/feedback-screen'

import copy from '@/copy/feedback-screen.json'
import en from '@/en.json'

import { settingsKitParts } from '@/walks/settings-kit-parts'
import { exampleApp, listAnswers } from '../example-app'
import { createPlayground } from '../playground-section/playground'

const refuseMessage = exampleApp.saysNo({
  field: 'message',
  message: copy.problem,
})

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const feedbackScreenPlayground = createPlayground({
  control: FeedbackScreen,
  apiRows: copy.api,
  otherKitParts: settingsKitParts,
  importsByPath: { 'touchmade/feedback-screen': { FeedbackScreen } },
  isScreen: true,
  start: (
    <FeedbackScreen
      onReviewInStore={exampleApp.opensAnotherScreen}
      onSend={exampleApp.saysYes}
    />
  ),
  kinds: {
    onSend: { type: 'examples', examples: listAnswers(refuseMessage) },
    maxLength: { type: 'number', least: 20, most: 2000, step: 20 },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onReviewInStore: opensScreen,
    onDone: opensScreen,
    onClose: opensScreen,
  },
})
