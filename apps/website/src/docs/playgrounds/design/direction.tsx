import { DirectionProvider } from 'touchmade/direction'
import { Item, ItemContent, ItemDescription, ItemTitle } from 'touchmade/item'

import copy from '@/copy/direction.json'

import { createPlayground } from '@/docs/playground-section/playground'

const messageWidth = { width: 280, maxWidth: '100%' } as const

export const directionPlayground = createPlayground({
  control: DirectionProvider,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/direction': { DirectionProvider },
    'touchmade/item': { Item, ItemContent, ItemDescription, ItemTitle },
  },
  start: (
    <DirectionProvider style={messageWidth}>
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>{copy.showcaseEnglish.sender}</ItemTitle>
          <ItemDescription>{copy.showcaseEnglish.words}</ItemDescription>
        </ItemContent>
      </Item>
    </DirectionProvider>
  ),
})
