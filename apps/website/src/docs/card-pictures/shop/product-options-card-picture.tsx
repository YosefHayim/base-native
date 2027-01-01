import { StyleSheet } from 'react-native'
import { ProductOptions } from 'touchmade/product-options'

import copy from '@/copy/product-options.json'
import {
  apronOptions,
  linenVariants,
} from '@/examples/shop/product-options-shop'

const [colorOption] = apronOptions

const sampleOptions = [
  {
    id: 'color',
    label: copy.colorLabel,
    values: (colorOption?.values ?? []).map(function keepWords(value) {
      return { ...value, picture: null }
    }),
  },
  {
    id: 'size',
    label: copy.sizeLabel,
    values: [
      { id: 's', label: 'S' },
      { id: 'm', label: 'M' },
      { id: 'l', label: 'L' },
    ],
  },
]

export function ProductOptionsCardPicture() {
  return (
    <ProductOptions
      currency="USD"
      defaultValue={{ color: 'moss', size: 'm' }}
      entrance="none"
      locale={copy.locale}
      options={sampleOptions}
      style={styles.options}
      variants={linenVariants}
    />
  )
}

const styles = StyleSheet.create({
  options: {
    width: 208,
    alignSelf: 'center',
  },
})
