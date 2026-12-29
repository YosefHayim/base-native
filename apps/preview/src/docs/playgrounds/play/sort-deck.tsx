import { Item, ItemContent, ItemTitle } from 'touchmade/item'
import { SortDeck } from 'touchmade/sort-deck'

import copy from '@/copy/sort-deck.json'

import { createPlayground } from '@/docs/playground-section/playground'

const deckWidth = { width: 280, maxWidth: '100%' } as const

export const sortDeckPlayground = createPlayground({
  control: SortDeck,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/sort-deck': { SortDeck },
    'touchmade/item': { Item, ItemContent, ItemTitle },
  },
  start: (
    <SortDeck
      cardHeight={170}
      items={[
        {
          id: 'soup',
          label: 'Lemon lentil soup',
          content: (
            <Item>
              <ItemContent>
                <ItemTitle>{copy.recipes[1]?.name}</ItemTitle>
              </ItemContent>
            </Item>
          ),
        },
        {
          id: 'salad',
          label: 'Fennel and orange salad',
          content: (
            <Item>
              <ItemContent>
                <ItemTitle>{copy.recipes[2]?.name}</ItemTitle>
              </ItemContent>
            </Item>
          ),
        },
      ]}
      sides={{ left: 'Skip', right: 'Save' }}
      style={deckWidth}
    />
  ),
  leavesOut: ['value', 'defaultValue'],
  kinds: {
    cardHeight: { type: 'number', least: 140, most: 320, step: 10 },
  },
})
