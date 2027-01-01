import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import { ShimmerText } from 'touchmade/shimmer-text'

import copy from '@/copy/shimmer-text.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function ShimmerTextExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.stateApi} name={copy.stateName} span="third">
          <PhotoUpload />
        </ExampleCase>

        <ExampleCase api={copy.longApi} name={copy.longName} span="third">
          <ShimmerText>{copy.longText}</ShimmerText>
        </ExampleCase>

        <ExampleCase
          api={copy.rightToLeftApi}
          name={copy.rightToLeftName}
          span="third"
        >
          <DirectionProvider direction="rtl" entrance="none">
            <ShimmerText>{copy.rightToLeftText}</ShimmerText>
          </DirectionProvider>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <View>
            <ShimmerText size="sm">{copy.smallText}</ShimmerText>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.mediumApi} name={copy.mediumName} span="third">
          <View>
            <ShimmerText size="md">{copy.mediumText}</ShimmerText>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="third">
          <View>
            <ShimmerText size="lg">{copy.largeText}</ShimmerText>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
      <View style={styles.sample}>
        <ShimmerText>{copy.stateWorking}</ShimmerText>
        <Button
          entrance="none"
          label={copy.stateFinish}
          onPress={finish}
          size="sm"
          variant="outline"
        />
      </View>
    )
  }

  return (
    <View style={styles.sample}>
      <ShimmerText active={false}>{copy.stateDone}</ShimmerText>
      <Button
        entrance="none"
        label={copy.stateStart}
        onPress={uploadAgain}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  sample: {
    alignItems: 'flex-start',
    gap: 16,
  },
})
