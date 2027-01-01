import { InboxScreen } from 'touchmade/inbox-screen'

import copy from '@/copy/inbox-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import { InboxExample } from '@/docs/example-apps/inbox-example'
import type { ScreenStep } from '@/docs/stages/played-screen'

const showUnread: ScreenStep[] = [{ press: 'Unread 3' }]

const archiveClay: ScreenStep[] = [
  { press: 'More for Clay & Co' },
  { press: 'Archive' },
]

const { states } = copy

export function InboxScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        line={states.unreadLine}
        name={states.unread}
        steps={showUnread}
      >
        <InboxExample />
      </ScreenState>
      <ScreenState line={states.foundLine} name={states.found}>
        <InboxExample defaultSearch={copy.search} />
      </ScreenState>
      <ScreenState
        line={states.archivedLine}
        name={states.archived}
        steps={archiveClay}
      >
        <InboxExample />
      </ScreenState>
      <ScreenState line={states.offlineLine} name={states.offline}>
        <InboxExample status="offline" />
      </ScreenState>
      <ScreenState line={states.loadingLine} name={states.loading}>
        <InboxScreen
          conversations={[]}
          status="loading"
          onOpen={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={states.failedLine} name={states.failed}>
        <InboxScreen
          conversations={[]}
          status="failed"
          onOpen={exampleApp.opensAnotherScreen}
          onRetry={exampleApp.losesConnection}
        />
      </ScreenState>
      <ScreenState line={states.emptyLine} name={states.empty}>
        <InboxScreen
          conversations={[]}
          onCompose={exampleApp.opensAnotherScreen}
          onOpen={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={states.nothingLine} name={states.nothing}>
        <InboxExample defaultSearch={copy.searchNothing} />
      </ScreenState>
    </ScreenStates>
  )
}
