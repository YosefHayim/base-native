import { PhoneField } from 'touchmade/phone-field'

import copy from '@/copy/phone-field.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const GERMAN_SPEAKING = ['DE', 'AT', 'CH']

export function PhoneFieldExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.countryNote} title={copy.countryTitle}>
        <ExampleCase api={copy.frenchApi} name={copy.frenchName} span="half">
          <PhoneField defaultCountry="FR" label={copy.frenchLabel} />
        </ExampleCase>
        <ExampleCase api={copy.shortApi} name={copy.shortName} span="half">
          <PhoneField
            countries={GERMAN_SPEAKING}
            countryNames={copy.shortNames}
            defaultCountry="DE"
            label={copy.shortLabel}
            words={{ searchCountries: copy.shortSearch }}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.errorApi} name={copy.errorName} span="half">
          <PhoneField
            defaultValue={copy.errorValue}
            error={copy.errorText}
            label={copy.errorLabel}
          />
        </ExampleCase>
        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <PhoneField
            defaultValue={copy.disabledValue}
            description={copy.disabledNote}
            disabled
            label={copy.disabledLabel}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
