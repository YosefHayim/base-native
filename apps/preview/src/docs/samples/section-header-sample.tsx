import { StyleSheet, View } from 'react-native'
import { SectionHeader } from 'touchmade/section-header'

import copy from '@/copy/section-header.json'

import { FittedSample } from './sample-frame'

export function SectionHeaderSample() {
  return (
    <FittedSample
      sampleHeight={headerSampleHeight}
      sampleWidth={headerSampleWidth}
    >
      <View style={looks.page}>
        <SectionHeader
          action={{ label: copy.add, icon: 'plus' }}
          count={copy.breads.length}
          description={copy.sectionNote}
          entrance="none"
          onSearchTextChange={ignoreSearch}
          title={copy.sectionTitle}
        />
      </View>
    </FittedSample>
  )
}

function ignoreSearch() {}

const headerSampleWidth = 280
const headerSampleHeight = 168

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})
