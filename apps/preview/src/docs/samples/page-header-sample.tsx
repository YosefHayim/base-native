import { PageHeader } from 'base-native/page-header'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/page-header.json'

import { FittedSample } from './sample-frame'

export function PageHeaderSample() {
  return (
    <FittedSample
      sampleHeight={pageHeaderSampleHeight}
      sampleWidth={pageHeaderSampleWidth}
    >
      <View style={looks.page}>
        <PageHeader
          crumbs={pageCrumbs}
          entrance="none"
          layout="simple"
          picture={null}
          primaryLabel={copy.primary}
          secondaryLabel={copy.secondary}
          description="Ready for the board."
          title={copy.pageTitle}
        />
      </View>
    </FittedSample>
  )
}

const pageHeaderSampleWidth = 400
const pageHeaderSampleHeight = 200

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})

const pageCrumbs = [
  { id: 'home', label: copy.crumbHome },
  { id: 'section', label: copy.crumbSection },
]
