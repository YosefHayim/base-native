import { Envelope } from 'touchmade/envelope'
import { Item, ItemContent, ItemDescription, ItemTitle } from 'touchmade/item'

import copy from '@/copy/envelope.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const envelopeWidth = { width: 280, maxWidth: '100%' } as const

export const envelopePlayground = createPlayground({
  control: Envelope,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/envelope': { Envelope },
    'touchmade/item': { Item, ItemContent, ItemDescription, ItemTitle },
  },
  start: (
    <Envelope
      words={{ putBack: copy.showcaseClose }}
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
