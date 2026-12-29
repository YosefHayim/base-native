import { Dot } from 'touchmade/dot'
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from 'touchmade/item'

import copy from '@/copy/dot.json'

import { createPlayground } from '@/docs/playground-section/playground'

const messageWidth = { width: 300, maxWidth: '100%' } as const

export const dotPlayground = createPlayground({
  control: Dot,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/dot': { Dot },
    'touchmade/item': {
      Item,
      ItemContent,
      ItemDescription,
      ItemMedia,
      ItemTitle,
    },
  },
  start: (
    <Item style={messageWidth} variant="outline">
      <ItemMedia>
        <Dot />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{copy.showcaseMessages[0]?.sender}</ItemTitle>
        <ItemDescription>{copy.showcaseMessages[0]?.preview}</ItemDescription>
      </ItemContent>
    </Item>
  ),
})
