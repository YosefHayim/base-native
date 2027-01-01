import { Button } from 'touchmade/button'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from 'touchmade/item'
import { Label } from 'touchmade/label'

import copy from '@/copy/item.json'

import { createPlayground } from '@/docs/playground-section/playground'

const rowSize = { width: 316, maxWidth: '100%' } as const

export const itemPlayground = createPlayground({
  control: Item,
  apiRows: copy.api,
  otherKitParts: [ItemGroup, ItemSeparator],
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/label': { Label },
    'touchmade/item': {
      Item,
      ItemActions,
      ItemContent,
      ItemDescription,
      ItemMedia,
      ItemTitle,
    },
  },
  start: (
    <Item variant="outline" style={rowSize}>
      <ItemMedia variant="icon">
        <Label>{copy.showcaseDevices[0]?.mark}</Label>
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{copy.showcaseDevices[0]?.name}</ItemTitle>
        <ItemDescription>{copy.showcaseDevices[0]?.lastSeen}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button label={copy.showcaseSignOut} size="sm" variant="outline" />
      </ItemActions>
    </Item>
  ),
  alsoTries: ['ItemMedia variant'],
})
