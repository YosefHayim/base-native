import { AskPermissionScreen } from 'touchmade/ask-permission-screen'
import { Icon } from 'touchmade/icon'
import { NotificationWeek } from 'touchmade/notification-week'
import copy from '@/copy/ask-permission-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { accountKitParts } from '@/walks/account-kit-parts'

const sayBusy = exampleApp.saysNo({ message: copy.noAnswer })

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const askPermissionScreenPlayground = createPlayground({
  control: AskPermissionScreen,
  apiRows: copy.api,
  otherKitParts: accountKitParts,
  importsByPath: {
    'touchmade/ask-permission-screen': { AskPermissionScreen },
    'touchmade/icon': { Icon },
    'touchmade/notification-week': { NotificationWeek },
  },
  isScreen: true,
  // The other permissions don't take onLater and onBack.
  leavesOut: ['permission'],
  start: (
    <AskPermissionScreen
      example={
        <NotificationWeek
          appSign={<Icon name="flame" />}
          caption={copy.notifications.caption}
          notifications={copy.notifications.week}
        />
      }
      line={copy.notifications.line}
      permission="notifications"
      settingsSteps={copy.notifications.settingsSteps}
      title={copy.notifications.title}
      onAllow={sayBusy}
      onGoWithout={exampleApp.opensAnotherScreen}
      onOpenSettings={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    onAllow: { type: 'examples', examples: listAnswers(sayBusy) },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german.words,
      },
    },
    onLater: opensScreen,
    onBack: opensScreen,
    onOpenSettings: opensScreen,
    onGoWithout: opensScreen,
  },
})
