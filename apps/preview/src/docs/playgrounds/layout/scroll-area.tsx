import { Item, ItemGroup, ItemTitle } from 'touchmade/item'
import { ScrollArea } from 'touchmade/scroll-area'

import copy from '@/copy/scroll-area.json'

import { createPlayground } from '@/docs/playground-section/playground'

const frameSize = { width: 280, height: 140, maxWidth: '100%' } as const

export const scrollAreaPlayground = createPlayground({
  control: ScrollArea,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/item': { Item, ItemGroup, ItemTitle },
    'touchmade/scroll-area': { ScrollArea },
  },
  start: (
    <ScrollArea style={frameSize}>
      <ItemGroup>
        <Item variant="outline">
          <ItemTitle>{copy.lines[0]}</ItemTitle>
        </Item>
        <Item variant="outline">
          <ItemTitle>{copy.lines[1]}</ItemTitle>
        </Item>
        <Item variant="outline">
          <ItemTitle>{copy.lines[2]}</ItemTitle>
        </Item>
        <Item variant="outline">
          <ItemTitle>{copy.lines[3]}</ItemTitle>
        </Item>
      </ItemGroup>
    </ScrollArea>
  ),
})
