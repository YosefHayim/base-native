import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Typewriter } from 'touchmade/typewriter'

import copy from '@/copy/typewriter.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface TypedAgainProps {
  lines: readonly string[]
  lettersPerSecond?: number
}

export function TypewriterExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.linesNote} title={copy.linesTitle}>
        <ExampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <TypedAgain lines={copy.oneLines} />
        </ExampleCase>

        <ExampleCase api={copy.severalApi} name={copy.severalName} span="half">
          <TypedAgain lines={copy.severalLines} />
        </ExampleCase>

        <ExampleCase api={copy.loopApi} name={copy.loopName} span="half">
          <View style={styles.searchField}>
            <Typewriter loop lines={copy.loopLines} variant="muted" />
          </View>
        </ExampleCase>

        <ExampleCase
          api={copy.headlineApi}
          name={copy.headlineName}
          span="half"
        >
          <Typewriter loop lines={copy.headlineLines} size="lg" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.speedNote} title={copy.speedTitle}>
        <ExampleCase api={copy.slowApi} name={copy.slowName} span="half">
          <TypedAgain lettersPerSecond={10} lines={copy.slowLines} />
        </ExampleCase>

        <ExampleCase api={copy.fastApi} name={copy.fastName} span="half">
          <TypedAgain lettersPerSecond={70} lines={copy.fastLines} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function TypedAgain(typing: TypedAgainProps) {
  const [timesTyped, setTimesTyped] = useState(0)

  function typeAgain() {
    setTimesTyped(timesTyped + 1)
  }

  return (
    <View style={styles.sample}>
      <Typewriter key={timesTyped} {...typing} />

      <Button
        entrance="none"
        label={copy.again}
        onPress={typeAgain}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  sample: {
    alignSelf: 'stretch',
    alignItems: 'flex-start',
    gap: 16,
  },
  searchField: {
    alignSelf: 'stretch',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: design.input,
    borderRadius: 999,
  },
})
