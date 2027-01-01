import { NotificationsScreen } from 'touchmade/notifications-screen'

import copy from '@/copy/notifications-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import {
  exampleNow,
  NotificationsExample,
} from '@/docs/example-apps/notifications-example'
import type { ScreenStep } from '@/docs/stages/played-screen'

const takeShift: ScreenStep[] = [{ press: copy.notifications.shift.yes }]
const markAllRead: ScreenStep[] = [{ press: 'Mark all read' }]

const { states } = copy

export function NotificationsScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        line={states.answeredLine}
        name={states.answered}
        steps={takeShift}
      >
        <NotificationsExample />
      </ScreenState>
      <ScreenState
        line={states.answerFailedLine}
        name={states.answerFailed}
        steps={takeShift}
      >
        <NotificationsExample onAnswer={exampleApp.losesConnection} />
      </ScreenState>
      <ScreenState
        line={states.allReadLine}
        name={states.allRead}
        steps={markAllRead}
      >
        <NotificationsExample />
      </ScreenState>
      <ScreenState line={states.kindLine} name={states.kind}>
        <NotificationsExample defaultFilter="orders" />
      </ScreenState>
      <ScreenState line={states.offlineLine} name={states.offline}>
        <NotificationsExample status="offline" />
      </ScreenState>
      <ScreenState line={states.nothingUnreadLine} name={states.nothingUnread}>
        <NotificationsExample allRead={true} defaultFilter="unread" />
      </ScreenState>
      <ScreenState line={states.loadingLine} name={states.loading}>
        <NotificationsScreen
          notifications={[]}
          now={exampleNow}
          status="loading"
          onOpen={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={states.failedLine} name={states.failed}>
        <NotificationsScreen
          notifications={[]}
          now={exampleNow}
          status="failed"
          onOpen={exampleApp.opensAnotherScreen}
          onRetry={exampleApp.losesConnection}
        />
      </ScreenState>
      <ScreenState line={states.emptyLine} name={states.empty}>
        <NotificationsScreen
          notifications={[]}
          now={exampleNow}
          onOpen={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
    </ScreenStates>
  )
}
