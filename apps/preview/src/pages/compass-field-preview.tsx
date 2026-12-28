import { StyleSheet, View } from 'react-native'
import { CompassField } from 'touchmade/compass-field'

import copy from '@/copy/compass-field.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { VoiceDrawingBoard } from '@/docs/voice-drawing-board'

import { CompassFieldPlaces } from './compass-field-places'

export function CompassFieldPreview() {
  return (
    <View style={looks.boards}>
      <SampleBoard>
        <SampleGroup note={copy.placeNote} title={copy.placeTitle}>
          <SampleCase api={copy.placeApi} name={copy.placeName} span="full">
            <CompassFieldPlaces />
          </SampleCase>
        </SampleGroup>
      </SampleBoard>

      <VoiceDrawingBoard Drawing={CompassField} copy={copy} />
    </View>
  )
}

const looks = StyleSheet.create({
  boards: {
    width: '100%',
    gap: 48,
  },
})
