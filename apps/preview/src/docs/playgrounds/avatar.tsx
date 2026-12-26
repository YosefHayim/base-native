import { Avatar, AvatarBadge } from 'base-native/avatar'

import copy from '@/copy/avatar.json'

import { createPlayground } from '../playground-section/playground'

export const avatarPlayground = createPlayground({
  control: Avatar,
  apiRows: copy.api,
  importsByPath: {
    'base-native/avatar': { Avatar, AvatarBadge },
  },
  start: (
    <Avatar name={copy.badgePerson} size="xl">
      <AvatarBadge />
    </Avatar>
  ),
})
