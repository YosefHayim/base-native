import { SuccessScreen } from 'base-native/success-screen'

import copy from '@/copy/success-screen.json'
import en from '@/en.json'

import { exampleApp } from '../example-app'
import { createPlayground } from '../playground-section/playground'

export const successScreenPlayground = createPlayground({
  control: SuccessScreen,
  apiRows: copy.api,
  importsByPath: { 'base-native/success-screen': { SuccessScreen } },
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
