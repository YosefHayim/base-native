import { AddressBook } from 'touchmade/address-book'

import copy from '@/copy/address-book.json'
import { home, parents } from '@/pages/address-book-places'

import { FittedSample } from './sample-frame'

export function AddressBookSample() {
  return (
    <FittedSample sampleHeight={270} sampleWidth={300}>
      <AddressBook
        addresses={[home, parents]}
        defaultValue={home.id}
        entrance="none"
        label={copy.sampleLabel}
      />
    </FittedSample>
  )
}
