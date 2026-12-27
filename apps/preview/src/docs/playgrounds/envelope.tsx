import { Envelope } from 'base-native/envelope'
import { Item, ItemContent, ItemDescription, ItemTitle } from 'base-native/item'

import copy from '@/copy/envelope.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const envelopeWidth = { width: 280, maxWidth: '100%' } as const

export const envelopePlayground = createPlayground({
  control: Envelope,
  apiRows: copy.api,
  importsByPath: {
    'base-native/envelope': { Envelope },
    'base-native/item': { Item, ItemContent, ItemDescription, ItemTitle },
  },
  start: (
    <Envelope
      closeLabel={copy.showcaseClose}
      label={copy.showcaseOpen}
      open={false}
      sealLetter={copy.showcaseSealLetter}
      style={envelopeWidth}
      onOpenChange={changesSetting('open')}
    >
      <Item entrance="none">
        <ItemContent>
          <ItemTitle>{copy.showcaseTitle}</ItemTitle>
          <ItemDescription>{copy.playgroundText}</ItemDescription>
        </ItemContent>
      </Item>
    </Envelope>
  ),
  leavesOut: ['defaultOpen'],
})
