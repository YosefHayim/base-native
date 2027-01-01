import { Card, CardHeader, CardTitle } from 'touchmade/card'
import { Flag } from 'touchmade/flag'
import { Icon } from 'touchmade/icon'
import { StickerPeel } from 'touchmade/sticker-peel'

import copy from '@/copy/sticker-peel.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const peelWidth = { width: 300, maxWidth: '100%' } as const
const pageHeight = { height: 220 }

export const stickerPeelPlayground = createPlayground({
  control: StickerPeel,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/card': { Card, CardHeader, CardTitle },
    'touchmade/flag': { Flag },
    'touchmade/icon': { Icon },
    'touchmade/sticker-peel': { StickerPeel },
  },
  start: (
    <StickerPeel
      max={3}
      onPlacedChange={changesSetting('placed')}
      placed={[{ id: 'flag', x: 0.75, y: 0.3, angle: 7 }]}
      stickers={[
        {
          id: 'flag',
          label: 'Portugal',
          outline: 'circle',
          content: <Flag code="PT" height={56} shape="circle" width={56} />,
        },
        {
          id: 'train',
          label: 'Train',
          content: <Icon color="#c65a3a" height={42} name="train" width={42} />,
        },
        {
          id: 'coffee',
          label: 'Coffee',
          outline: 'circle',
          content: (
            <Icon color="#1d2f4a" height={38} name="coffee" width={38} />
          ),
        },
      ]}
      style={peelWidth}
    >
      <Card entrance="none" style={pageHeight}>
        <CardHeader>
          <CardTitle>{copy.playgroundWords}</CardTitle>
        </CardHeader>
      </Card>
    </StickerPeel>
  ),
  leavesOut: ['placed', 'defaultPlaced'],
  kinds: {
    max: { type: 'number', least: 1, most: 3, step: 1 },
  },
})
