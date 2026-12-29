import { MoneyField } from 'touchmade/money-field'

import copy from '@/copy/money-field.json'

import { createPlayground } from '@/docs/playground-section/playground'

const fieldWidth = { width: 280 }

export const moneyFieldPlayground = createPlayground({
  control: MoneyField,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/money-field': { MoneyField },
  },
  start: (
    <MoneyField
      currency="USD"
      defaultValue={124000}
      label={copy.sampleLabel}
      locale={copy.locale}
      style={fieldWidth}
    />
  ),
  leavesOut: ['value', 'defaultValue'],
  kinds: {
    currency: { type: 'choice', choices: ['USD', 'EUR', 'JPY', 'INR'] },
    locale: { type: 'choice', choices: ['en-US', 'de-DE', 'fr-FR', 'en-IN'] },
  },
})
