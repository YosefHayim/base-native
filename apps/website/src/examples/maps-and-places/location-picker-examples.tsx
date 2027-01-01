import { StyleSheet } from 'react-native'
import { LocationPicker } from 'touchmade/location-picker'

import copy from '@/copy/location-picker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { exampleApp } from '@/docs/example-apps/example-app'
import {
  findTownAddress,
  SOUTH_OF_THE_RIVER,
  START_POINT,
} from '@/examples/maps-and-places/location-picker-streets'
import { renderTown } from '@/examples/maps-and-places/location-picker-town'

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
            style={styles.picker}
          >
            {renderTown}
          </LocationPicker>
        </ExampleCase>

        <ExampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <LocationPicker
            defaultValue={START_POINT}
            onFindAddress={failToFindAddress}
            style={styles.picker}
          >
            {renderTown}
          </LocationPicker>
        </ExampleCase>

        <ExampleCase api={copy.noneApi} name={copy.noneName} span="half">
          <LocationPicker
            defaultValue={START_POINT}
            onFindAddress={findNoAddress}
            style={styles.picker}
          >
            {renderTown}
          </LocationPicker>
        </ExampleCase>

        <ExampleCase api={copy.loadingApi} name={copy.loadingName} span="half">
          <LocationPicker
            defaultValue={START_POINT}
            onFindAddress={lookForever}
            style={styles.picker}
          >
            {renderTown}
          </LocationPicker>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  picker: {
    height: 380,
  },
})
