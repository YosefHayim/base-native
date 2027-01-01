import { GuestPicker } from 'touchmade/guest-picker'

import copy from '@/copy/guest-picker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  alone,
  couple,
  family,
  fiveGuests,
  missingAge,
} from './guest-picker-example'

export function GuestPickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.roomNote} title={copy.roomTitle}>
        <ExampleCase api={copy.fiveApi} name={copy.fiveName} span="half">
          <GuestPicker
            asksAges={false}
            defaultValue={fiveGuests}
            entrance="none"
          />
        </ExampleCase>
        <ExampleCase
          api={copy.alonePartyApi}
          name={copy.alonePartyName}
          span="half"
        >
          <GuestPicker defaultValue={alone} entrance="none" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.ageNote} title={copy.ageTitle}>
        <ExampleCase api={copy.agesApi} name={copy.agesName} span="half">
          <GuestPicker defaultValue={missingAge} entrance="none" />
        </ExampleCase>
        <ExampleCase api={copy.noAgesApi} name={copy.noAgesName} span="half">
          <GuestPicker
            asksAges={false}
            defaultValue={missingAge}
            entrance="none"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.placeNote} title={copy.placeTitle}>
        <ExampleCase api={copy.flightApi} name={copy.flightName} span="half">
          <GuestPicker
            defaultValue={couple}
            entrance="none"
            maxGuestsPerRoom={9}
            maxRooms={1}
          />
        </ExampleCase>
        <ExampleCase api={copy.adultsApi} name={copy.adultsName} span="half">
          <GuestPicker defaultValue={couple} entrance="none" maxChildren={0} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <GuestPicker disabled defaultValue={family} entrance="none" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
