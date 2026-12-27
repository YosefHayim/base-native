import { CardDescription } from 'base-native/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'base-native/collapsible'
import { Label } from 'base-native/label'

import copy from '@/copy/collapsible.json'

import { createPlayground } from '../playground-section/playground'

const listWidth = { width: 260, maxWidth: '100%' } as const

export const collapsiblePlayground = createPlayground({
  control: Collapsible,
  apiRows: copy.api,
  importsByPath: {
    'base-native/card': { CardDescription },
    'base-native/collapsible': {
      Collapsible,
      CollapsibleContent,
      CollapsibleTrigger,
    },
    'base-native/label': { Label },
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
