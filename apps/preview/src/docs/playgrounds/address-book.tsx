import { AddressBook } from 'touchmade/address-book'

import copy from '@/copy/address-book.json'
import { home, office, parents } from '@/pages/address-book-places'

import { exampleApp } from '../example-app'
import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const stageWidth = { width: 320 }

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const addressBookPlayground = createPlayground({
  control: AddressBook,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/address-book': { AddressBook },
  },
  start: (
    <AddressBook
      addresses={[home, office, parents]}
      defaultAddressId="home"
      label={copy.sampleLabel}
      style={stageWidth}
      undoSeconds={8}
      value="home"
      onAddPress={exampleApp.opensAnotherScreen}
      onDefaultAddressChange={changesSetting('defaultAddressId')}
      onEditPress={exampleApp.opensAnotherScreen}
      onRemove={exampleApp.opensAnotherScreen}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['value', 'defaultValue', 'defaultAddressId'],
  kinds: {
    undoSeconds: { type: 'number', least: 2, most: 20, step: 1 },
    onAddPress: opensScreen,
    onEditPress: opensScreen,
    onRemove: opensScreen,
  },
  dataTypes: {
    addresses: 'SavedAddress[]',
    value: 'string | null',
    defaultAddressId: 'string | null',
  },
})
