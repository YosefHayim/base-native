import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { type LoaderShape, ShapeLoader } from 'touchmade/shape-loader'

import copy from '@/copy/shape-loader.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const TWO_SHAPES: readonly LoaderShape[] = ['circle', 'sun']

export function ShapeLoaderExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <ShapeLoader label={copy.smallLabel} size="sm" />
        </ExampleCase>
        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <ShapeLoader size="lg" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.choiceNote} title={copy.choiceTitle}>
        <ExampleCase api={copy.shapesApi} name={copy.shapesName} span="half">
          <ShapeLoader shapes={TWO_SHAPES} />
        </ExampleCase>
        <ExampleCase api={copy.doneApi} name={copy.doneName} span="half">
          <FinishingLoader />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
    <View style={styles.finishing}>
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

const styles = StyleSheet.create({
  finishing: {
    alignItems: 'center',
    gap: 18,
  },
})
