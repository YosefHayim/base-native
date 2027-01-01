import { ReturnItems } from 'touchmade/return-items'

import copy from '@/copy/return-items.json'
import {
  changesSetting,
  createPlayground,
  runsLine,
} from '@/docs/playground-section/playground'
import {
  answerForOne,
  card,
  changedMind,
  credit,
  plainBowl,
  plainMug,
  plainVase,
  reasons,
  returnDay,
} from '@/examples/shop/return-items-order'

const stageWidth = { width: 340, maxWidth: '100%' } as const

function answerSent() {
  return Promise.resolve()
}

runsLine(answerSent, {
  handlerName: 'handleSend',
  line: 'return Promise.resolve()',
  uses: ReturnItems,
})

export const returnItemsPlayground = createPlayground({
  control: ReturnItems,
  apiRows: copy.api,
  importsByPath: { 'touchmade/return-items': { ReturnItems } },
  start: (
    <ReturnItems
      currency="USD"
      items={[plainMug, plainBowl, plainVase]}
      locale={copy.locale}
      reasons={reasons}
      refunds={[card, credit]}
      style={stageWidth}
      today={returnDay}
      value={answerForOne({
        itemId: plainMug.id,
        quantity: 2,
        reasonId: changedMind.id,
      })}
      onSend={answerSent}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: [
    'value',
    'defaultValue',
    'photos',
    'onAddPhoto',
    'onRemovePhoto',
    'onRetryPhoto',
  ],
  kinds: {
    currency: { type: 'choice', choices: ['USD', 'EUR', 'JPY', 'INR'] },
    locale: { type: 'choice', choices: ['en-US', 'de-DE', 'fr-FR', 'en-IN'] },
  },
  dataTypes: {
    items: 'ReturnableItem[]',
    reasons: 'ReturnReason[]',
    refunds: 'RefundChoice[]',
    value: 'ReturnRequest',
  },
})
