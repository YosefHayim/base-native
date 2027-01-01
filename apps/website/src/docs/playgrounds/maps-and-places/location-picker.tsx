import { BackgroundPattern } from 'touchmade/background-pattern'
import { LocationPicker } from 'touchmade/location-picker'

import copy from '@/copy/location-picker.json'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'
import {
  createPlayground,
  runsLine,
} from '@/docs/playground-section/playground'
import {
  failToFindAddress,
  findNoAddress,
} from '@/examples/maps-and-places/location-picker-examples'

const pickerSize = { width: 300, maxWidth: '100%', height: 400 } as const

async function findOneAddress() {
  await waitLikeANetwork()

  return { title: copy.sampleStreet, description: copy.sampleCity }
}

// The code under the stage shows what each of them answers.
runsLine(findOneAddress, {
  handlerName: 'findAddress',
  line: "return Promise.resolve({ title: 'Rua do Teatro 62', description: 'Vila Serena' })",
  uses: LocationPicker,
})

runsLine(findNoAddress, {
  handlerName: 'findAddress',
  line: 'return Promise.resolve(null)',
  uses: LocationPicker,
})

runsLine(failToFindAddress, {
  handlerName: 'findAddress',
  line: "return Promise.reject(new Error('No connection'))",
  uses: LocationPicker,
})

export const locationPickerPlayground = createPlayground({
  control: LocationPicker,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/background-pattern': { BackgroundPattern },
    'touchmade/location-picker': { LocationPicker },
  },
  start: (
    <LocationPicker
      defaultValue={{ latitude: 38.69, longitude: -9.36 }}
      onFindAddress={findOneAddress}
      stepMeters={10}
      style={pickerSize}
    >
      <BackgroundPattern
        entrance="none"
        height={280}
        variant="grid"
        width={300}
      />
    </LocationPicker>
  ),
  leavesOut: ['value', 'defaultValue'],
  kinds: {
    stepMeters: { type: 'number', least: 5, most: 100, step: 5 },
    onFindAddress: {
      type: 'examples',
      examples: {
        [copy.playgroundFound]: findOneAddress,
        [copy.playgroundNone]: findNoAddress,
        [copy.playgroundFails]: failToFindAddress,
      },
    },
  },
})
