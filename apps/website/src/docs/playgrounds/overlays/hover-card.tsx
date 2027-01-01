import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from 'touchmade/hover-card'
import { ItemDescription, ItemTitle } from 'touchmade/item'
import { Label } from 'touchmade/label'

import copy from '@/copy/hover-card.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const hoverCardPlayground = createPlayground({
  control: HoverCard,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/hover-card': {
      HoverCard,
      HoverCardContent,
      HoverCardTrigger,
    },
    'touchmade/item': { ItemDescription, ItemTitle },
    'touchmade/label': { Label },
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
