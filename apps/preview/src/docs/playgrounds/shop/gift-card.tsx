import { GiftCard } from 'touchmade/gift-card'

import copy from '@/copy/gift-card.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const stageWidth = { width: 320 }

export const giftCardPlayground = createPlayground({
  control: GiftCard,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/gift-card': { GiftCard },
  },
  start: (
    <GiftCard
      amount={5000}
      balance={5000}
      code={copy.code}
      currency="USD"
      from={copy.from}
      locale={copy.locale}
      message={copy.message}
      open={false}
      style={stageWidth}
      to={copy.to}
      onOpenChange={changesSetting('open')}
    />
  ),
  leavesOut: ['defaultOpen'],
  kinds: {
    amount: { type: 'number', least: 1000, most: 20000, step: 500 },
    balance: { type: 'number', least: 0, most: 20000, step: 250 },
    currency: { type: 'choice', choices: ['USD', 'EUR', 'JPY', 'INR'] },
    locale: { type: 'choice', choices: ['en-US', 'de-DE', 'fr-FR', 'en-IN'] },
  },
})
