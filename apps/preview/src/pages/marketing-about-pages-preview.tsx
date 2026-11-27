import {
  MARKETING_ABOUT_LAYOUTS,
  type MarketingAboutLayout,
  MarketingAboutPage,
} from 'base-native/marketing-about-pages'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/marketing-about-pages.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

function showAboutSample(layout: MarketingAboutLayout, index: number) {
  return (
    <SampleCase
      api={copy.sampleApi}
      key={layout}
      name={copy.sampleNames[index] ?? copy.defaultSampleName}
      span="full"
    >
      <View style={looks.fill}>
        <MarketingAboutPage entrance="none" layout={layout} words={copy} />
      </View>
    </SampleCase>
  )
}

export function MarketingAboutPagesPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.samplesNote} title={copy.samplesTitle}>
        {MARKETING_ABOUT_LAYOUTS.map(showAboutSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  fill: {
    width: '100%',
    alignSelf: 'stretch',
  },
})
