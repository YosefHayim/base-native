import { CardDescription } from 'touchmade/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'touchmade/collapsible'
import { Label } from 'touchmade/label'

import copy from '@/copy/collapsible.json'

import { createPlayground } from '@/docs/playground-section/playground'

const listWidth = { width: 260, maxWidth: '100%' } as const

export const collapsiblePlayground = createPlayground({
  control: Collapsible,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/card': { CardDescription },
    'touchmade/collapsible': {
      Collapsible,
      CollapsibleContent,
      CollapsibleTrigger,
    },
    'touchmade/label': { Label },
  },
  start: (
    <Collapsible style={listWidth}>
      <CollapsibleTrigger>
        <Label>{copy.showcaseShow}</Label>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <CardDescription>{copy.playgroundDelivery}</CardDescription>
        <CardDescription>{copy.playgroundService}</CardDescription>
        <CardDescription>{copy.playgroundTip}</CardDescription>
      </CollapsibleContent>
    </Collapsible>
  ),
  leavesOut: ['open'],
})
