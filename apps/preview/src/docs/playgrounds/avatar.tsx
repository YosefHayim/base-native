import { Avatar, AvatarBadge, AvatarFallback } from 'base-native/avatar'

import copy from '@/copy/avatar.json'

import { createPlayground } from '../playground-section/playground'

export const avatarPlayground = createPlayground({
  control: Avatar,
  apiRows: copy.api,
  importsByPath: {
    'base-native/avatar': { Avatar, AvatarBadge, AvatarFallback },
  },
  start: (
    <Avatar size="lg">
      <AvatarFallback>{copy.showcasePeople[0]?.initials}</AvatarFallback>
      <AvatarBadge />
    </Avatar>
  ),
})
