import { PhoneField } from 'touchmade/phone-field'

import copy from '@/copy/phone-field.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const GERMAN_SPEAKING = ['DE', 'AT', 'CH']

export function PhoneFieldPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.countryNote} title={copy.countryTitle}>
        <SampleCase api={copy.frenchApi} name={copy.frenchName} span="half">
          <PhoneField defaultCountry="FR" label={copy.frenchLabel} />
        </SampleCase>
        <SampleCase api={copy.shortApi} name={copy.shortName} span="half">
          <PhoneField
            countries={GERMAN_SPEAKING}
            countryNames={copy.shortNames}
            defaultCountry="DE"
            label={copy.shortLabel}
            words={{ searchCountries: copy.shortSearch }}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.errorApi} name={copy.errorName} span="half">
          <PhoneField
            defaultValue={copy.errorValue}
            error={copy.errorText}
            label={copy.errorLabel}
          />
        </SampleCase>
        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <PhoneField
            defaultValue={copy.disabledValue}
            description={copy.disabledNote}
            disabled
            label={copy.disabledLabel}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
