import { Avatar } from 'touchmade/avatar'
import { NotificationStack } from 'touchmade/notification-stack'

import copy from '@/copy/notification-stack.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const notificationStackPlayground = createPlayground({
  control: NotificationStack,
  apiRows: copy.api,
  otherKitParts: [Avatar],
  importsByPath: { 'touchmade/notification-stack': { NotificationStack } },
  start: (
    <NotificationStack
      label={copy.sampleLabel}
      notifications={copy.sampleNotifications}
      onOpenChange={changesSetting('open')}
      open={false}
    />
  ),
  leavesOut: ['defaultOpen'],
})
