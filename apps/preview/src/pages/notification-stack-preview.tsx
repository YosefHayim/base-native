import {
  NotificationStack,
  type StackedNotification,
} from 'base-native/notification-stack'
import { useState } from 'react'

import copy from '@/copy/notification-stack.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { dropNotifications } from './notification-stack-showcase'

export function NotificationStackPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.openApi} name={copy.openName} span="half">
          <OpenReminders />
        </SampleCase>

        <SampleCase api={copy.firmApi} name={copy.firmName} span="half">
          <NotificationStack
            label={copy.firmLabel}
            notifications={copy.firmNotifications}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
