import { type WhatsNewChange, WhatsNewScreen } from 'touchmade/whats-new-screen'

import copy from '@/copy/whats-new-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'

const { heat, share, quiet } = copy.changes

const changes: WhatsNewChange[] = [
  { title: heat.title, line: heat.plainLine, sign: 'flame' },
  { ...share, sign: 'send' },
  { ...quiet, sign: 'moon' },
]

export const whatsNewScreenPlayground = createPlayground({
  control: WhatsNewScreen,
  apiRows: copy.api,
  importsByPath: { 'touchmade/whats-new-screen': { WhatsNewScreen } },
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
