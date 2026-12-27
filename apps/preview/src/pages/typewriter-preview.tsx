import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { Typewriter } from 'base-native/typewriter'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/typewriter.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface TypedAgainProps {
  lines: readonly string[]
  lettersPerSecond?: number
}

export function TypewriterPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.linesNote} title={copy.linesTitle}>
        <SampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <TypedAgain lines={copy.oneLines} />
        </SampleCase>

        <SampleCase api={copy.severalApi} name={copy.severalName} span="half">
          <TypedAgain lines={copy.severalLines} />
        </SampleCase>

        <SampleCase api={copy.loopApi} name={copy.loopName} span="half">
          <View style={looks.searchField}>
            <Typewriter loop lines={copy.loopLines} variant="muted" />
          </View>
        </SampleCase>

        <SampleCase api={copy.headlineApi} name={copy.headlineName} span="half">
          <Typewriter loop lines={copy.headlineLines} size="lg" />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.speedNote} title={copy.speedTitle}>
        <SampleCase api={copy.slowApi} name={copy.slowName} span="half">
          <TypedAgain lettersPerSecond={10} lines={copy.slowLines} />
        </SampleCase>

        <SampleCase api={copy.fastApi} name={copy.fastName} span="half">
          <TypedAgain lettersPerSecond={70} lines={copy.fastLines} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function TypedAgain(typing: TypedAgainProps) {
  const [timesTyped, setTimesTyped] = useState(0)

  function typeAgain() {
    setTimesTyped(timesTyped + 1)
  }

  return (
    <View style={looks.sample}>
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

const looks = StyleSheet.create({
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
