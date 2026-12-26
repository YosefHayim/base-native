import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from 'base-native/hover-card'
import { ItemDescription, ItemTitle } from 'base-native/item'
import { Label } from 'base-native/label'

import copy from '@/copy/hover-card.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const hoverCardPlayground = createPlayground({
  control: HoverCard,
  apiRows: copy.api,
  importsByPath: {
    'base-native/hover-card': {
      HoverCard,
      HoverCardContent,
      HoverCardTrigger,
    },
    'base-native/item': { ItemDescription, ItemTitle },
    'base-native/label': { Label },
  },
  start: (
    <HoverCard
      open={false}
      onOpenChange={changesSetting('open')}
      openDelay={300}
      closeDelay={300}
    >
      <HoverCardTrigger>
        <Label>{copy.showcase.name}</Label>
      </HoverCardTrigger>
      <HoverCardContent>
        <ItemTitle>{copy.showcase.name}</ItemTitle>
        <ItemDescription>{copy.showcase.role}</ItemDescription>
      </HoverCardContent>
    </HoverCard>
  ),
  leavesOut: ['defaultOpen'],
  alsoTries: ['HoverCardContent side', 'HoverCardContent align'],
  kinds: {
    openDelay: { type: 'number', least: 0, most: 1000, step: 100 },
    closeDelay: { type: 'number', least: 0, most: 1000, step: 100 },
  },
})
