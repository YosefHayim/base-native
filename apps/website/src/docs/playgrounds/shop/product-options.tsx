import { ProductOptions } from 'touchmade/product-options'

import copy from '@/copy/product-options.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const optionsWidth = { width: 280, maxWidth: '100%' } as const

export const productOptionsPlayground = createPlayground({
  control: ProductOptions,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/product-options': { ProductOptions },
  },
  start: (
    <ProductOptions
      currency="USD"
      locale={copy.locale}
      options={[
        {
          id: 'color',
          label: copy.colorLabel,
          values: [
            { id: 'moss', label: copy.moss, swatch: '#66735a' },
            { id: 'clay', label: copy.clay, swatch: '#b2674a' },
            { id: 'sand', label: copy.sand, swatch: '#cdbb9c' },
          ],
        },
        {
          id: 'size',
          label: copy.sizeLabel,
          values: [
            { id: 'm', label: 'M' },
            { id: 'l', label: 'L' },
          ],
        },
      ]}
      style={optionsWidth}
      value={{ color: 'moss', size: 'm' }}
      variants={[
        { choice: { color: 'moss', size: 'm' }, price: 6400 },
        { choice: { color: 'moss', size: 'l' }, price: 6400, stock: 0 },
        { choice: { color: 'clay', size: 'm' }, price: 6400, stock: 2 },
        { choice: { color: 'clay', size: 'l' }, price: 7200 },
        { choice: { color: 'sand', size: 'm' }, price: 6400 },
      ]}
      onValueChange={changesSetting('value')}
    />
  ),
  dataTypes: { value: 'ProductChoice' },
  leavesOut: ['defaultValue'],
  kinds: {
    currency: { type: 'choice', choices: ['USD', 'EUR', 'JPY', 'INR'] },
    locale: { type: 'choice', choices: ['en-US', 'de-DE', 'fr-FR', 'en-IN'] },
  },
})
