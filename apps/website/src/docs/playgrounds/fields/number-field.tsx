import { NumberField } from 'touchmade/number-field'

import copy from '@/copy/number-field.json'

import { createPlayground } from '@/docs/playground-section/playground'

const fieldWidth = { width: 280 }

export const numberFieldPlayground = createPlayground({
  control: NumberField,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/number-field': { NumberField },
  },
  start: (
    <NumberField
      decimals={0}
      defaultValue={4}
      description={copy.showcaseGuestsNote}
      label={copy.sampleLabel}
      locale={copy.locale}
      max={8}
      min={1}
      step={1}
      style={fieldWidth}
    />
  ),
  leavesOut: ['value', 'defaultValue'],
  kinds: {
    decimals: { type: 'number', least: 0, most: 3, step: 1 },
    locale: { type: 'choice', choices: ['en-US', 'de-DE', 'fr-FR', 'en-IN'] },
    max: { type: 'number', least: 5, most: 100, step: 1 },
    min: { type: 'number', least: -20, most: 5, step: 1 },
    step: { type: 'number', least: 1, most: 10, step: 1 },
  },
})
