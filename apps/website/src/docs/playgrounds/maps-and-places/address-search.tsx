import { AddressSearch } from 'touchmade/address-search'

import copy from '@/copy/address-search.json'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'
import {
  createPlayground,
  runsLine,
} from '@/docs/playground-section/playground'
import {
  failToSearch,
  findNoAddresses,
} from '@/examples/maps-and-places/address-search-service'

const stageWidth = { width: 300 }

// Whatever is typed, so that nobody has to guess a street that exists.
async function findTwoAddresses() {
  await waitLikeANetwork()

  return copy.addresses.slice(0, 2)
}

// The code under the stage shows what each of them answers.
runsLine(findTwoAddresses, {
  handlerName: 'searchAddresses',
  line: "return Promise.resolve([{ id: 'carter', title: '12 Carter Street', address: { street: '12 Carter Street', city: 'Portland' } }])",
  uses: AddressSearch,
})

runsLine(findNoAddresses, {
  handlerName: 'searchAddresses',
  line: 'return Promise.resolve([])',
  uses: AddressSearch,
})

runsLine(failToSearch, {
  handlerName: 'searchAddresses',
  line: "return Promise.reject(new Error('No connection'))",
  uses: AddressSearch,
})

export const addressSearchPlayground = createPlayground({
  control: AddressSearch,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/address-search': { AddressSearch },
  },
  start: (
    <AddressSearch
      label={copy.sampleLabel}
      style={stageWidth}
      onSearch={findTwoAddresses}
    />
  ),
  leavesOut: ['value', 'defaultValue', 'errors'],
  kinds: {
    onSearch: {
      type: 'examples',
      examples: {
        [copy.playgroundWorks]: findTwoAddresses,
        [copy.playgroundNone]: findNoAddresses,
        [copy.playgroundFails]: failToSearch,
      },
    },
  },
})
