import { Item, ItemContent, ItemTitle } from 'base-native/item'
import { SortDeck } from 'base-native/sort-deck'

import copy from '@/copy/sort-deck.json'

import { createPlayground } from '../playground-section/playground'

const deckWidth = { width: 280, maxWidth: '100%' } as const

export const sortDeckPlayground = createPlayground({
  control: SortDeck,
  apiRows: copy.api,
  importsByPath: {
    'base-native/sort-deck': { SortDeck },
    'base-native/item': { Item, ItemContent, ItemTitle },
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
