import { Button } from 'base-native/button'
import { type LoaderShape, ShapeLoader } from 'base-native/shape-loader'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/shape-loader.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const TWO_SHAPES: readonly LoaderShape[] = ['circle', 'sun']

export function ShapeLoaderPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <ShapeLoader label={copy.smallLabel} size="sm" />
        </SampleCase>
        <SampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <ShapeLoader size="lg" />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.choiceNote} title={copy.choiceTitle}>
        <SampleCase api={copy.shapesApi} name={copy.shapesName} span="half">
          <ShapeLoader shapes={TWO_SHAPES} />
        </SampleCase>
        <SampleCase api={copy.doneApi} name={copy.doneName} span="half">
          <FinishingLoader />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function FinishingLoader() {
  const [isDone, setIsDone] = useState(false)

  function changeDone() {
    setIsDone(isDone == false)
  }

  let label = copy.finish

  if (isDone) {
    label = copy.restart
  }

  return (
    <View style={looks.finishing}>
      <ShapeLoader done={isDone} />
      <Button
        entrance="none"
        label={label}
        onPress={changeDone}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const looks = StyleSheet.create({
  finishing: {
    alignItems: 'center',
    gap: 18,
  },
})
