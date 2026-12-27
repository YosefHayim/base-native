import { Dot } from 'base-native/dot'
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from 'base-native/item'

import copy from '@/copy/dot.json'

import { createPlayground } from '../playground-section/playground'

const messageWidth = { width: 300, maxWidth: '100%' } as const

export const dotPlayground = createPlayground({
  control: Dot,
  apiRows: copy.api,
  importsByPath: {
    'base-native/dot': { Dot },
    'base-native/item': {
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
