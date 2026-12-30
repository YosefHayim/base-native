import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Slider } from 'touchmade/slider'
import copy from '@/copy/slider.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const startingThumb = 40

function createStartingThumbs(): readonly number[] {
  return [startingThumb]
}

function sayEuros(euros: number) {
  return `€ ${euros}`
}

export function SliderExamples() {
  const [thumbs, setThumbs] = useState(createStartingThumbs)

  function handleSliderChange(nextThumbs: readonly number[]) {
    setThumbs(nextThumbs)
  }

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.trackNote} title={copy.trackTitle}>
        <ExampleCase api={copy.defaultApi} name={copy.defaultName} span="half">
          <View style={styles.sample}>
            <Text style={styles.caption}>{copy.caption}</Text>
            <Slider
              entrance="none"
              label={copy.volumeName}
              value={thumbs}
              onValueChange={handleSliderChange}
            />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.rangeApi} name={copy.rangeName} span="half">
          <View style={styles.sample}>
            <Slider
              defaultValue={[20, 70]}
              describeValue={sayEuros}
              entrance="none"
              label={copy.rangeLabels}
            />
          </View>
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <View style={styles.sample}>
            <Slider
              defaultValue={[60]}
              disabled
              entrance="none"
              label={copy.volumeName}
            />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  sample: {
    width: '100%',
    gap: design.captionGap,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
