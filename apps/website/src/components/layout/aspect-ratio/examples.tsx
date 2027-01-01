import { StyleSheet } from 'react-native'
import { AspectRatio } from 'touchmade/aspect-ratio'
import { design } from 'touchmade/design'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import copy from './words.json'

export function AspectRatioExamples() {
  const wideFrameRatio = 16 / 9

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.ratioNote} title={copy.ratioTitle}>
        <ExampleCase api={copy.wideApi} name={copy.wideName} span="half">
          <AspectRatio
            entrance="none"
            ratio={wideFrameRatio}
            style={styles.frame}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const frameWidth = 240

const styles = StyleSheet.create({
  frame: {
    width: frameWidth,
    backgroundColor: design.secondary,
    borderRadius: design.radiusMedium,
  },
})
