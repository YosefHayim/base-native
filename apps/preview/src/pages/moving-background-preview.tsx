import { MovingBackground } from 'base-native/moving-background'
import { StyleSheet } from 'react-native'

import copy from '@/copy/moving-background.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const PINE = '#0f766e'
const CLAY = '#c2562d'

export function MovingBackgroundPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.variantNote} title={copy.variantTitle}>
        <SampleCase api={copy.glowApi} name={copy.glowName} span="half">
          <MovingBackground style={looks.screen} variant="glow" />
        </SampleCase>
        <SampleCase api={copy.linesApi} name={copy.linesName} span="half">
          <MovingBackground color={PINE} style={looks.screen} variant="lines" />
        </SampleCase>
        <SampleCase api={copy.grainApi} name={copy.grainName} span="half">
          <MovingBackground color={CLAY} style={looks.screen} variant="grain" />
        </SampleCase>
        <SampleCase api={copy.dotsApi} name={copy.dotsName} span="half">
          <MovingBackground style={looks.screen} variant="dots" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  screen: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
})
