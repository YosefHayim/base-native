import { ImageViewer } from 'base-native/image-viewer'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/image-viewer.json'

import { ThemeScope } from '../theme-scope'
import { FittedSample } from './sample-frame'

export function ImageViewerSample() {
  return (
    <FittedSample
      sampleHeight={viewerSampleSide}
      sampleWidth={viewerSampleSide}
    >
      <View style={looks.viewer}>
        <ThemeScope themeMode="light">
          <View style={looks.viewer}>
            <ImageViewer
              entrance="none"
              isOpen
              labels={copy.labels}
              pictures={copy.pictures}
              stage="frame"
            />
          </View>
        </ThemeScope>
      </View>
    </FittedSample>
  )
}

// The framed viewer is 360 high, so a square of that size keeps it balanced.
const viewerSampleSide = 360

const looks = StyleSheet.create({
  viewer: {
    width: viewerSampleSide,
  },
})
