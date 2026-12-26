import { InlineCta } from 'base-native/inline-cta'
import { StyleSheet, View } from 'react-native'

import { FittedSample } from './sample-frame'

export function InlineCtaSample() {
  return (
    <FittedSample
      sampleHeight={inlineCtaSampleHeight}
      sampleWidth={inlineCtaSampleWidth}
    >
      <View style={looks.page}>
        <InlineCta
          entrance="none"
          layout="actions"
          primaryLabel="Read"
          secondaryLabel="Later"
          description="Keep up to date."
          title="Share notes"
        />
      </View>
    </FittedSample>
  )
}

const inlineCtaSampleWidth = 350
const inlineCtaSampleHeight = 180

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})
