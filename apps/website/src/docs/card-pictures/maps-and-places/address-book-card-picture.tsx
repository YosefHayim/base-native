import { AddressBook } from 'touchmade/address-book'

import copy from '@/copy/address-book.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { home, parents } from '@/examples/maps-and-places/address-book-places'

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
