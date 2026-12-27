import { DirectionProvider } from 'base-native/direction'
import { Item, ItemContent, ItemDescription, ItemTitle } from 'base-native/item'

import copy from '@/copy/direction.json'

import { createPlayground } from '../playground-section/playground'

const messageWidth = { width: 280, maxWidth: '100%' } as const

export const directionPlayground = createPlayground({
  control: DirectionProvider,
  apiRows: copy.api,
  importsByPath: {
    'base-native/direction': { DirectionProvider },
    'base-native/item': { Item, ItemContent, ItemDescription, ItemTitle },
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
