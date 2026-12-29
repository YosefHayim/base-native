import { CallScreen } from 'touchmade/call-screen'
import { InboxScreen } from 'touchmade/inbox-screen'
import copy from '@/copy/call-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { messagesKitParts } from '@/walks/messages-kit-parts'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

const loudness = { type: 'number', least: 0, most: 1, step: 0.05 } as const

export const callScreenPlayground = createPlayground({
  control: CallScreen,
  apiRows: copy.api,
  otherKitParts: [...messagesKitParts, InboxScreen],
  importsByPath: { 'touchmade/call-screen': { CallScreen } },
  isScreen: true,
  start: (
    <CallScreen
      connection="good"
      person={giveFace({ name: 'Noa Levi' })}
      theirLevel={0.4}
      yourLevel={0.5}
      onCallAgain={exampleApp.opensAnotherScreen}
      onClose={exampleApp.opensAnotherScreen}
      onEnd={exampleApp.opensAnotherScreen}
      onMutedChange={exampleApp.opensAnotherScreen}
      onSpeakerChange={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    theirLevel: loudness,
    yourLevel: loudness,
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onCallAgain: opensScreen,
    onClose: opensScreen,
    startedAt: {
      type: 'examples',
      examples: {
        [copy.notStarted]: undefined,
        [copy.startedOn]: Date.UTC(2027, 2, 1, 9, 12),
      },
    },
    endedAt: {
      type: 'examples',
      examples: {
        [copy.notStarted]: undefined,
        [copy.endedOn]: Date.UTC(2027, 2, 1, 9, 24),
      },
    },
    onFlipCamera: opensScreen,
    onMutedChange: opensScreen,
    onSpeakerChange: opensScreen,
    onVideoChange: opensScreen,
  },
  dataTypes: { person: 'CallPerson' },
})
