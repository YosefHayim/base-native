import { MultiSelect } from 'base-native/multi-select'

import copy from '@/copy/multi-select.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function MultiSelectPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.foldApi} name={copy.foldName} span="half">
          <MultiSelect
            defaultValue={copy.peopleChosen}
            entrance="none"
            label={copy.peopleLabel}
            options={copy.people}
          />
        </SampleCase>

        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <MultiSelect
            entrance="none"
            label={copy.peopleLabel}
            options={copy.people}
            placeholder={copy.peoplePlaceholder}
          />
        </SampleCase>

        <SampleCase api={copy.shortApi} name={copy.shortName} span="half">
          <MultiSelect
            defaultValue={copy.daysChosen}
            entrance="none"
            label={copy.daysLabel}
            options={copy.days}
            showSearch={false}
          />
        </SampleCase>

        <SampleCase api={copy.invalidApi} name={copy.invalidName} span="half">
          <MultiSelect
            entrance="none"
            invalid={true}
            label={copy.toppingsLabel}
            options={copy.toppings}
            placeholder={copy.toppingsPlaceholder}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
