import { NotificationStack } from 'base-native/notification-stack'

import copy from '@/copy/notification-stack.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const notificationStackPlayground = createPlayground({
  control: NotificationStack,
  apiRows: copy.api,
  importsByPath: { 'base-native/notification-stack': { NotificationStack } },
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
