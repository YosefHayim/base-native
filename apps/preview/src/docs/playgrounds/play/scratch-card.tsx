import { ItemDescription, ItemTitle } from 'touchmade/item'
import { ScratchCard } from 'touchmade/scratch-card'

import copy from '@/copy/scratch-card.json'

import {
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

const cardSize = { width: 280, minHeight: 176 }

export const scratchCardPlayground = createPlayground({
  control: ScratchCard,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/scratch-card': { ScratchCard },
    'touchmade/item': { ItemDescription, ItemTitle },
  },
  start: (
    <ScratchCard
      label={copy.scratchLabel}
      onReveal={changesSettingTo('revealed', true, 'handleReveal')}
      revealAt={0.55}
      revealed={false}
      words={{ reveal: copy.revealLabel }}
      style={cardSize}
    >
      <ItemTitle>{copy.primaryBig}</ItemTitle>
      <ItemDescription>{copy.primarySmall}</ItemDescription>
    </ScratchCard>
  ),
  leavesOut: ['defaultRevealed', 'defaultScratch'],
  kinds: { revealAt: { type: 'number', least: 0.2, most: 0.9, step: 0.05 } },
})
