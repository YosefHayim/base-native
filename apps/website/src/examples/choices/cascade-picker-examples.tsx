import { type CascadeOption, CascadePicker } from 'touchmade/cascade-picker'

import copy from '@/copy/cascade-picker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const districtsWithoutCities = copy.places.map(function toDistrict(place) {
  return { id: place.id, label: place.label, hasChildren: true }
})

// Stands in for a server: it answers after a moment.
function loadPlaces(option: CascadeOption) {
  const everyPlace = copy.places.flatMap(function listCities(district) {
    return [district, ...district.children]
  })
  const found = everyPlace.find(function hasId(place) {
    return place.id == option.id
  })

  const children: CascadeOption[] = (found?.children || []).map(
    function toOption(place) {
      return {
        id: place.id,
        label: place.label,
        hasChildren: 'children' in place,
      }
    },
  )

  return new Promise<CascadeOption[]>(function answerLater(resolve) {
    setTimeout(function answer() {
      resolve(children)
    }, 700)
  })
}

export function CascadePickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.columnsNote} title={copy.columnsTitle}>
        <ExampleCase api={copy.columnsApi} name={copy.columnsName} span="full">
          <CascadePicker
            defaultValue={['lisboa', 'lisbon']}
            label={copy.label}
            options={copy.places}
            search
            words={{ search: copy.searchLabel }}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.waysNote} title={copy.waysTitle}>
        <ExampleCase api={copy.sheetApi} name={copy.sheetName} span="half">
          <CascadePicker
            label={copy.label}
            layout="sheet"
            options={copy.places}
            placeholder={copy.placeholder}
          />
        </ExampleCase>

        <ExampleCase api={copy.loadApi} name={copy.loadName} span="half">
          <CascadePicker
            label={copy.label}
            onLoadChildren={loadPlaces}
            options={districtsWithoutCities}
            placeholder={copy.loadPlaceholder}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
