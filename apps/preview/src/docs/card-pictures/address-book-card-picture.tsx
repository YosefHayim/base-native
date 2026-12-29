import { AddressBook } from 'touchmade/address-book'

import copy from '@/copy/address-book.json'
import { home, parents } from '@/pages/address-book-places'

import { FittedCardPicture } from './card-picture-frame'

export function AddressBookCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={270} cardPictureWidth={300}>
      <AddressBook
        addresses={[home, parents]}
        defaultValue={home.id}
        entrance="none"
        label={copy.sampleLabel}
      />
    </FittedCardPicture>
  )
}
