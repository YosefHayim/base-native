import { CardDescription } from 'base-native/card'
import { ExpandingCard } from 'base-native/expanding-card'
import { Image } from 'react-native'

import copy from '@/copy/expanding-card.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const cardWidth = { width: 280, maxWidth: '100%' } as const
const filledFrame = { width: '100%', height: '100%' } as const

export const expandingCardPlayground = createPlayground({
  control: ExpandingCard,
  apiRows: copy.api,
  importsByPath: {
    'base-native/card': { CardDescription },
    'base-native/expanding-card': { ExpandingCard },
    'react-native': { Image },
  },
  start: (
    <ExpandingCard
      description={copy.playgroundDescription}
      open={false}
      picture={
        <Image
          accessibilityLabel={copy.playgroundPhotoLabel}
          source={{ uri: copy.playgroundPhotoAddress }}
          style={filledFrame}
        />
      }
      ratio={1.5}
      style={cardWidth}
      title={copy.playgroundTitle}
      onOpenChange={changesSetting('open')}
    >
      <CardDescription>{copy.playgroundWords}</CardDescription>
    </ExpandingCard>
  ),
  leavesOut: ['defaultOpen'],
  kinds: {
    ratio: { type: 'number', least: 1, most: 2.5, step: 0.25 },
    topInset: { type: 'number', least: 0, most: 60, step: 4 },
    bottomInset: { type: 'number', least: 0, most: 40, step: 2 },
  },
})
