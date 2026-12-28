import { StyleSheet, View } from 'react-native'
import { SectionFooter } from 'touchmade/section-footer'

import copy from '@/copy/section-footer.json'

import { FittedSample } from './sample-frame'

export function SectionFooterSample() {
  return (
    <FittedSample
      sampleHeight={footerSampleHeight}
      sampleWidth={footerSampleWidth}
    >
      <View style={looks.page}>
        <SectionFooter
          changes={priceChanges}
          entrance="none"
          onSave={ignorePress}
          onUndo={ignorePress}
        />
      </View>
    </FittedSample>
  )
}

function ignorePress() {}

const footerSampleWidth = 270
const footerSampleHeight = 168

const priceChanges = [
  {
    id: 'price',
    label: copy.priceLabel,
    from: copy.priceBefore,
    to: copy.priceAfter,
  },
]

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})
