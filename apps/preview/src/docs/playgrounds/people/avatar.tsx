import { Avatar, AvatarBadge } from 'touchmade/avatar'

import copy from '@/copy/avatar.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const avatarPlayground = createPlayground({
  control: Avatar,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/avatar': { Avatar, AvatarBadge },
  },
  // Half a typed color is no color, so there are a few to choose from.
  kinds: {
    planColor: { type: 'choice', choices: ['#be185d', '#0369a1', '#fde047'] },
  },
  start: (
    <Avatar name={copy.badgePerson} plan={copy.plan} size="xl">
      <AvatarBadge />
    </Avatar>
  ),
})
