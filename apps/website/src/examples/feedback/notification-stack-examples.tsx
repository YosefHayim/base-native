import { useState } from 'react'
import {
  NotificationStack,
  type StackedNotification,
} from 'touchmade/notification-stack'

import copy from '@/copy/notification-stack.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { dropNotifications } from './notification-stack-showcase'

export function NotificationStackExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <OpenReminders />
        </ExampleCase>

        <ExampleCase api={copy.firmApi} name={copy.firmName} span="half">
          <NotificationStack
            label={copy.firmLabel}
            notifications={copy.firmNotifications}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function OpenReminders() {
  const [reminders, setReminders] = useState<readonly StackedNotification[]>(
    copy.sampleNotifications,
  )

  function remove(names: readonly string[]) {
    setReminders(dropNotifications(reminders, names))
  }

  return (
    <NotificationStack
      defaultOpen
      label={copy.sampleLabel}
      notifications={reminders}
      onRemove={remove}
    />
  )
}
