import { design } from 'base-native/design'
import { Slider } from 'base-native/slider'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/slider.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const startingThumb = 40

function createStartingThumbs(): readonly number[] {
  return [startingThumb]
}

function sayEuros(euros: number) {
  return `€ ${euros}`
}

export function SliderPreview() {
  const [thumbs, setThumbs] = useState(createStartingThumbs)

  function handleSliderChange(nextThumbs: readonly number[]) {
    setThumbs(nextThumbs)
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.trackNote} title={copy.trackTitle}>
        <SampleCase api={copy.defaultApi} name={copy.defaultName} span="half">
          <View style={looks.sample}>
            <Text style={looks.caption}>{copy.caption}</Text>
            <Slider
              entrance="none"
              label={copy.volumeName}
              value={thumbs}
              onValueChange={handleSliderChange}
            />
          </View>
        </SampleCase>

        <SampleCase api={copy.rangeApi} name={copy.rangeName} span="half">
          <View style={looks.sample}>
            <Slider
              defaultValue={[20, 70]}
              describeValue={sayEuros}
              entrance="none"
              label={copy.rangeLabels}
            />
          </View>
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <View style={looks.sample}>
            <Slider
              defaultValue={[60]}
              disabled
              entrance="none"
              label={copy.volumeName}
            />
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  sample: {
    width: '100%',
    gap: design.captionGap,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
