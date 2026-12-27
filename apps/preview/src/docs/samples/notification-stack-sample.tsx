import { NotificationStack } from 'base-native/notification-stack'

import copy from '@/copy/notification-stack.json'

export function NotificationStackSample() {
  return (
    <NotificationStack
      label={copy.sampleLabel}
      notifications={copy.sampleNotifications}
    />
  )
}
