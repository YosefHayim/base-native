import { StyleSheet, View } from 'react-native'
import { CompassField } from 'touchmade/compass-field'

import copy from '@/copy/compass-field.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'

import { CompassFieldPlaces } from './compass-field-places'

export function CompassFieldExamples() {
  return (
    <View style={styles.boards}>
      <ExampleBoard>
        <ExampleGroup note={copy.placeNote} title={copy.placeTitle}>
          <ExampleCase api={copy.placeApi} name={copy.placeName} span="full">
            <CompassFieldPlaces />
          </ExampleCase>
        </ExampleGroup>
      </ExampleBoard>

      <VoiceDrawingBoard Drawing={CompassField} copy={copy} />
    </View>
  )
}

const styles = StyleSheet.create({
  boards: {
    width: '100%',
    gap: 48,
  },
})
