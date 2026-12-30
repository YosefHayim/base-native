import { StyleSheet } from 'react-native'
import { PriceTug } from 'touchmade/price-tug'

import copy from '@/copy/price-tug.json'

export function PriceTugCardPicture() {
  return (
    <PriceTug
      currency="€"
      label={copy.offerLabel}
      style={styles.rope}
      theirPrice={420}
      yourPrice={340}
    />
  )
}

const styles = StyleSheet.create({
  rope: {
    width: 220,
    alignSelf: 'center',
  },
})
