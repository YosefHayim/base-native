import { useState } from 'react'
import { AddressBook, type SavedAddress } from 'touchmade/address-book'

import copy from '@/copy/address-book.json'
import { waitLikeANetwork } from '@/docs/example-app'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

import { home, office, parents } from './address-book-places'

export function AddressBookShowcase() {
  const [addresses, setAddresses] = useState<readonly SavedAddress[]>([
    home,
    office,
  ])
  const [addressId, setAddressId] = useState<string | null>(home.id)
  const [defaultId, setDefaultId] = useState<string | null>(home.id)
  const hasParents = addresses.includes(parents)

  function addParents() {
    setAddresses([...addresses, parents])
    setAddressId(parents.id)
  }

  async function removeAddress(removedId: string) {
    await waitLikeANetwork()

    setAddresses(function dropAddress(addressesBefore) {
      return addressesBefore.filter(function staysThere(address) {
        return address.id != removedId
      })
    })
  }

  let addAddress: { onAddPress?: () => void } = { onAddPress: addParents }

  if (hasParents) {
    addAddress = {}
  }

  return (
    <ShowcaseSheet>
      <AddressBook
        {...addAddress}
        addresses={addresses}
        defaultAddressId={defaultId}
        entrance="none"
        label={copy.sampleLabel}
        value={addressId}
        onDefaultAddressChange={setDefaultId}
        onRemove={removeAddress}
        onValueChange={setAddressId}
      />
    </ShowcaseSheet>
  )
}
