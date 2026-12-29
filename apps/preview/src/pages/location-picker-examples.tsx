import { StyleSheet } from 'react-native'
import { LocationPicker } from 'touchmade/location-picker'

import copy from '@/copy/location-picker.json'
import { exampleApp } from '@/docs/example-app'
import { ExampleBoard, ExampleCase, ExampleGroup } from '@/docs/example-case'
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

export function LocationPickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <ExampleCase api={copy.problemApi} name={copy.problemName} span="half">
          <LocationPicker
            defaultValue={SOUTH_OF_THE_RIVER}
            onFindAddress={findTownAddress}
            style={looks.picker}
          >
            {renderTown}
          </LocationPicker>
        </ExampleCase>

        <ExampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <LocationPicker
            defaultValue={START_POINT}
            onFindAddress={failToFindAddress}
            style={looks.picker}
          >
            {renderTown}
          </LocationPicker>
        </ExampleCase>

        <ExampleCase api={copy.noneApi} name={copy.noneName} span="half">
          <LocationPicker
            defaultValue={START_POINT}
            onFindAddress={findNoAddress}
            style={looks.picker}
          >
            {renderTown}
          </LocationPicker>
        </ExampleCase>

        <ExampleCase api={copy.loadingApi} name={copy.loadingName} span="half">
          <LocationPicker
            defaultValue={START_POINT}
            onFindAddress={lookForever}
            style={looks.picker}
          >
            {renderTown}
          </LocationPicker>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  picker: {
    height: 380,
  },
})
