import { StyleSheet } from 'react-native'
import { LocationPicker } from 'touchmade/location-picker'

import copy from '@/copy/location-picker.json'
import { exampleApp } from '@/docs/example-app'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import {
  findTownAddress,
  SOUTH_OF_THE_RIVER,
  START_POINT,
} from '@/pages/location-picker-streets'
import { renderTown } from '@/pages/location-picker-town'

export async function findNoAddress() {
  await exampleApp.saysYes()

  return null
}

export async function failToFindAddress() {
  await exampleApp.losesConnection()

  return null
}

async function lookForever() {
  await exampleApp.neverAnswers()

  return null
}

export function LocationPickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <SampleCase api={copy.problemApi} name={copy.problemName} span="half">
          <LocationPicker
            defaultValue={SOUTH_OF_THE_RIVER}
            onFindAddress={findTownAddress}
            style={looks.picker}
          >
            {renderTown}
          </LocationPicker>
        </SampleCase>

        <SampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <LocationPicker
            defaultValue={START_POINT}
            onFindAddress={failToFindAddress}
            style={looks.picker}
          >
            {renderTown}
          </LocationPicker>
        </SampleCase>

        <SampleCase api={copy.noneApi} name={copy.noneName} span="half">
          <LocationPicker
            defaultValue={START_POINT}
            onFindAddress={findNoAddress}
            style={looks.picker}
          >
            {renderTown}
          </LocationPicker>
        </SampleCase>

        <SampleCase api={copy.loadingApi} name={copy.loadingName} span="half">
          <LocationPicker
            defaultValue={START_POINT}
            onFindAddress={lookForever}
            style={looks.picker}
          >
            {renderTown}
          </LocationPicker>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  picker: {
    height: 380,
  },
})
