import { NotificationStack } from 'touchmade/notification-stack'

import copy from './words.json'

export function NotificationStackCardPicture() {
  return (
    <NotificationStack
      label={copy.sampleLabel}
      notifications={copy.sampleNotifications}
    />
  )
}
