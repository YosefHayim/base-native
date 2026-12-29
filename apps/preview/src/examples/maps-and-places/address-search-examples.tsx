import { type AddressField, AddressSearch } from 'touchmade/address-search'

import copy from '@/copy/address-search.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { failToSearch, searchExampleAddresses } from './address-search-service'

const germanFields: readonly AddressField[] = [
  { part: 'street', label: copy.germanFields.street },
  { part: 'extra', label: copy.germanFields.extra, optional: true },
  { part: 'postalCode', label: copy.germanFields.postalCode, width: 'half' },
  { part: 'city', label: copy.germanFields.city, width: 'half' },
]

const germanLabels = {
  searchAgain: copy.germanAgain,
  optional: copy.germanOptional,
}

const postalCodeError = { postalCode: copy.errorText }

export function AddressSearchExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.startNote} title={copy.startTitle}>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <AddressSearch
            label={copy.sampleLabel}
            onSearch={searchExampleAddresses}
          />
        </ExampleCase>
        <ExampleCase api={copy.failingApi} name={copy.failingName} span="half">
          <AddressSearch
            label={copy.sampleLabel}
            placeholder={copy.failingLabel}
            onSearch={failToSearch}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.fieldsNote} title={copy.fieldsTitle}>
        <ExampleCase api={copy.filledApi} name={copy.filledName} span="half">
          <AddressSearch
            defaultValue={copy.filledAddress}
            label={copy.sampleLabel}
            onSearch={searchExampleAddresses}
          />
        </ExampleCase>
        <ExampleCase api={copy.germanApi} name={copy.germanName} span="half">
          <AddressSearch
            defaultValue={copy.germanAddress}
            fields={germanFields}
            label={copy.germanLabel}
            labels={germanLabels}
            onSearch={searchExampleAddresses}
          />
        </ExampleCase>
        <ExampleCase api={copy.errorApi} name={copy.errorName} span="half">
          <AddressSearch
            defaultValue={copy.wrongAddress}
            errors={postalCodeError}
            label={copy.sampleLabel}
            onSearch={searchExampleAddresses}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
