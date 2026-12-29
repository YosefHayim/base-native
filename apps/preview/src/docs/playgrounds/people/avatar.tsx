import { Avatar, AvatarBadge } from 'touchmade/avatar'

import copy from '@/copy/avatar.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const avatarPlayground = createPlayground({
  control: Avatar,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/avatar': { Avatar, AvatarBadge },
  },
  start: (
    <Avatar name={copy.badgePerson} size="xl">
      <AvatarBadge />
    </Avatar>
  ),
})
