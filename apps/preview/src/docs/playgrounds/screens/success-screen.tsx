import { SuccessScreen } from 'touchmade/success-screen'

import copy from '@/copy/success-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'

export const successScreenPlayground = createPlayground({
  control: SuccessScreen,
  apiRows: copy.api,
  importsByPath: { 'touchmade/success-screen': { SuccessScreen } },
  isScreen: true,
  start: (
    <SuccessScreen
      facts={copy.booked.facts}
      line={copy.booked.line}
      title={copy.booked.title}
      onDone={exampleApp.opensAnotherScreen}
      onMore={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    onMore: { type: 'handler', handler: exampleApp.opensAnotherScreen },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.long.words,
      },
    },
  },
})
