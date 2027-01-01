import { AddressBook } from 'touchmade/address-book'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { home, parents } from './places'
import copy from './words.json'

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
