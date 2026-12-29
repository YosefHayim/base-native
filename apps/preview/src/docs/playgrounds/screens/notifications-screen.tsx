import { NotificationsScreen } from 'touchmade/notifications-screen'

import copy from '@/copy/notifications-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import {
  exampleKinds,
  exampleNotifications,
  exampleNow,
} from '@/docs/example-apps/notifications-example'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { settingsKitParts } from '@/walks/settings-kit-parts'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const notificationsScreenPlayground = createPlayground({
  control: NotificationsScreen,
  apiRows: copy.api,
  otherKitParts: settingsKitParts,
  importsByPath: { 'touchmade/notifications-screen': { NotificationsScreen } },
  isScreen: true,
  start: (
    <NotificationsScreen
      kinds={exampleKinds}
      notifications={exampleNotifications}
      now={exampleNow}
      onAnswer={exampleApp.saysYes}
      onOpen={exampleApp.opensAnotherScreen}
      onReadChange={exampleApp.opensAnotherScreen}
    />
  ),
  leavesOut: ['locale', 'now', 'notifications'],
  kinds: {
    defaultFilter: {
      type: 'examples',
      examples: {
        [copy.playground.all]: 'all',
        [copy.playground.unread]: 'unread',
        [copy.kinds.orders]: 'orders',
      },
    },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onAnswer: {
      type: 'examples',
      examples: listAnswers(exampleApp.saysNo({ message: copy.answerRefused })),
    },
    onRetry: {
      type: 'examples',
      examples: listAnswers(exampleApp.saysNo({ message: copy.stillClosed })),
    },
    onBack: opensScreen,
    onReadChange: opensScreen,
    onRemove: opensScreen,
    onSettings: opensScreen,
    onUndoRemove: opensScreen,
  },
  dataTypes: { notifications: 'AppNotification[]' },
})
