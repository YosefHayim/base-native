import { Avatar, AvatarBadge } from 'touchmade/avatar'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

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
