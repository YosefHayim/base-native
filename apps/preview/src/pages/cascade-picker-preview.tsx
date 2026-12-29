import { type CascadeOption, CascadePicker } from 'touchmade/cascade-picker'

import copy from '@/copy/cascade-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function CascadePickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.columnsNote} title={copy.columnsTitle}>
        <SampleCase api={copy.columnsApi} name={copy.columnsName} span="full">
          <CascadePicker
            defaultValue={['lisboa', 'lisbon']}
            label={copy.label}
            options={copy.places}
            search
            words={{ search: copy.searchLabel }}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.waysNote} title={copy.waysTitle}>
        <SampleCase api={copy.sheetApi} name={copy.sheetName} span="half">
          <CascadePicker
            label={copy.label}
            layout="sheet"
            options={copy.places}
            placeholder={copy.placeholder}
          />
        </SampleCase>

        <SampleCase api={copy.loadApi} name={copy.loadName} span="half">
          <CascadePicker
            label={copy.label}
            onLoadChildren={loadPlaces}
            options={districtsWithoutCities}
            placeholder={copy.loadPlaceholder}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
