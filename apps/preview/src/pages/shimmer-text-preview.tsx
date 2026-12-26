import { Button } from 'base-native/button'
import { DirectionProvider } from 'base-native/direction'
import { ShimmerText } from 'base-native/shimmer-text'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/shimmer-text.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ShimmerTextPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.stateApi} name={copy.stateName} span="third">
          <PhotoUpload />
        </SampleCase>

        <SampleCase api={copy.longApi} name={copy.longName} span="third">
          <ShimmerText>{copy.longText}</ShimmerText>
        </SampleCase>

        <SampleCase
          api={copy.rightToLeftApi}
          name={copy.rightToLeftName}
          span="third"
        >
          <DirectionProvider direction="rtl" entrance="none">
            <ShimmerText>{copy.rightToLeftText}</ShimmerText>
          </DirectionProvider>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <View>
            <ShimmerText size="sm">{copy.smallText}</ShimmerText>
          </View>
        </SampleCase>

        <SampleCase api={copy.mediumApi} name={copy.mediumName} span="third">
          <View>
            <ShimmerText size="md">{copy.mediumText}</ShimmerText>
          </View>
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="third">
          <View>
            <ShimmerText size="lg">{copy.largeText}</ShimmerText>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function PhotoUpload() {
  const [isUploading, setIsUploading] = useState(true)

  function finish() {
    setIsUploading(false)
  }

  function uploadAgain() {
    setIsUploading(true)
  }

  if (isUploading) {
    return (
      <View style={looks.sample}>
        <ShimmerText>{copy.stateWorking}</ShimmerText>
        <Button
          entrance="none"
          label={copy.stateFinish}
          onPress={finish}
          size="small"
          variant="outline"
        />
      </View>
    )
  }

  return (
    <View style={looks.sample}>
      <ShimmerText active={false}>{copy.stateDone}</ShimmerText>
      <Button
        entrance="none"
        label={copy.stateStart}
        onPress={uploadAgain}
        size="small"
        variant="outline"
      />
    </View>
  )
}

const looks = StyleSheet.create({
  sample: {
    alignItems: 'flex-start',
    gap: 16,
  },
})
