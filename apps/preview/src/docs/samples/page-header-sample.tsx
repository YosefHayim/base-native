import { StyleSheet, View } from 'react-native'
import { PageHeader } from 'touchmade/page-header'

import copy from '@/copy/page-header.json'
import { MadeiraPicture } from '@/pages/expanding-card-pictures'

import { FittedSample } from './sample-frame'

export function PageHeaderSample() {
  return (
    <FittedSample
      sampleHeight={pageHeaderSampleHeight}
      sampleWidth={pageHeaderSampleWidth}
    >
      <PageHeader
        crumbs={copy.crumbs}
        entrance="none"
        picture={
          <View style={looks.picture}>
            <MadeiraPicture place="waterfall" />
          </View>
        }
        primaryLabel={copy.join}
        title={copy.showcaseTitle}
      />
    </FittedSample>
  )
}

const pageHeaderSampleWidth = 340
const pageHeaderSampleHeight = 410

const looks = StyleSheet.create({
  picture: {
    flex: 1,
  },
})
