import { StyleSheet, View } from 'react-native'
import { SizeGuide } from 'touchmade/size-guide'

import copy from '@/copy/size-guide.json'
import { shirtMeasures, shirtSizes } from '@/examples/shop/size-guide-example'

const chestOnly = shirtMeasures.slice(0, 1)

export function SizeGuideCardPicture() {
  return (
    <View style={styles.plate}>
      <SizeGuide
        defaultMeasurements={{ chest: 100 }}
        entrance="none"
        label={copy.tableLabel}
        measures={chestOnly}
        sizes={shirtSizes}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    width: 300,
  },
})
