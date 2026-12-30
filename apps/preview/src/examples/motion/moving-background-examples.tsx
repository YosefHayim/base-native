import { StyleSheet } from 'react-native'
import { MovingBackground } from 'touchmade/moving-background'

import copy from '@/copy/moving-background.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const PINE = '#0f766e'
const CLAY = '#c2562d'

export function MovingBackgroundExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.variantNote} title={copy.variantTitle}>
        <ExampleCase api={copy.glowApi} name={copy.glowName} span="half">
          <MovingBackground style={styles.screen} variant="glow" />
        </ExampleCase>
        <ExampleCase api={copy.linesApi} name={copy.linesName} span="half">
          <MovingBackground
            color={PINE}
            style={styles.screen}
            variant="lines"
          />
        </ExampleCase>
        <ExampleCase api={copy.grainApi} name={copy.grainName} span="half">
          <MovingBackground
            color={CLAY}
            style={styles.screen}
            variant="grain"
          />
        </ExampleCase>
        <ExampleCase api={copy.dotsApi} name={copy.dotsName} span="half">
          <MovingBackground style={styles.screen} variant="dots" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
})
