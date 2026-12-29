import { NotificationStack } from 'touchmade/notification-stack'

import copy from '@/copy/notification-stack.json'

export function NotificationStackCardPicture() {
  return (
    <NotificationStack
      label={copy.sampleLabel}
      notifications={copy.sampleNotifications}
    />
  )
}
