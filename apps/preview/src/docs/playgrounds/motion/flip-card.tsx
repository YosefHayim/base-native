import { FlipCard } from 'touchmade/flip-card'
import { Item, ItemContent, ItemTitle } from 'touchmade/item'

import copy from '@/copy/flip-card.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const cardWidth = { width: 240 }

export const flipCardPlayground = createPlayground({
  control: FlipCard,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/flip-card': { FlipCard },
    'touchmade/item': { Item, ItemContent, ItemTitle },
  },
  start: (
    <FlipCard
      back={
        <Item variant="outline">
          <ItemContent>
            <ItemTitle>{copy.sampleBack}</ItemTitle>
          </ItemContent>
        </Item>
      }
      flipped={false}
      front={
        <Item variant="outline">
          <ItemContent>
            <ItemTitle>{copy.sampleFront}</ItemTitle>
          </ItemContent>
        </Item>
      }
      style={cardWidth}
      turnBackLabel={copy.showWord}
      turnLabel={copy.showMeaning}
      onFlippedChange={changesSetting('flipped')}
    />
  ),
  leavesOut: ['defaultFlipped'],
})
