import { MultiSelect } from 'touchmade/multi-select'

import copy from '@/copy/multi-select.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function MultiSelectExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.foldApi} name={copy.foldName} span="half">
          <MultiSelect
            defaultValue={copy.peopleChosen}
            entrance="none"
            label={copy.peopleLabel}
            options={copy.people}
          />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <MultiSelect
            entrance="none"
            label={copy.peopleLabel}
            options={copy.people}
            placeholder={copy.peoplePlaceholder}
          />
        </ExampleCase>

        <ExampleCase api={copy.shortApi} name={copy.shortName} span="half">
          <MultiSelect
            defaultValue={copy.daysChosen}
            entrance="none"
            label={copy.daysLabel}
            options={copy.days}
            showSearch={false}
          />
        </ExampleCase>

        <ExampleCase api={copy.invalidApi} name={copy.invalidName} span="half">
          <MultiSelect
            entrance="none"
            invalid={true}
            label={copy.toppingsLabel}
            options={copy.toppings}
            placeholder={copy.toppingsPlaceholder}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
