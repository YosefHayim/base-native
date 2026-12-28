import { StyleSheet, View } from 'react-native'
import { Card } from 'touchmade/card'
import { CardHeader } from 'touchmade/card-header'

import copy from '@/copy/card-header.json'

import { FittedSample } from './sample-frame'

export function CardHeaderSample() {
  return (
    <FittedSample
      sampleHeight={headerSampleHeight}
      sampleWidth={headerSampleWidth}
    >
      <View style={looks.page}>
        <Card entrance="none">
          <CardHeader
            defaultValue="baking"
            description={copy.orderNote}
            entrance="none"
            states={copy.orderStates}
            title={copy.orderTitle}
          />
        </Card>
      </View>
    </FittedSample>
  )
}

const headerSampleWidth = 300
const headerSampleHeight = 168

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})
