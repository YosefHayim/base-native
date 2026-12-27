import {
  type WhatsNewChange,
  WhatsNewScreen,
} from 'base-native/whats-new-screen'

import copy from '@/copy/whats-new-screen.json'
import en from '@/en.json'

import { exampleApp } from '../example-app'
import { createPlayground } from '../playground-section/playground'

const { heat, share, quiet } = copy.changes

const changes: WhatsNewChange[] = [
  { title: heat.title, line: heat.plainLine, sign: 'flame' },
  { ...share, sign: 'send' },
  { ...quiet, sign: 'moon' },
]

export const whatsNewScreenPlayground = createPlayground({
  control: WhatsNewScreen,
  apiRows: copy.api,
  importsByPath: { 'base-native/whats-new-screen': { WhatsNewScreen } },
  isScreen: true,
  start: (
    <WhatsNewScreen
      changes={changes}
      version={copy.version}
      onDone={exampleApp.opensAnotherScreen}
    />
  ),
  dataTypes: { changes: 'WhatsNewChange[]' },
  kinds: {
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onBack: { type: 'handler', handler: exampleApp.opensAnotherScreen },
  },
})
