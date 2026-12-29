import { useEffect, useRef, useState } from 'react'

import type { SavedAddress } from './address-book-rules'

interface DefaultAddressSettings {
  defaultAddressId: string | null | undefined
  onDefaultAddressChange: ((addressId: string | null) => void) | undefined
}

interface AddressBookMoment {
  wantedDefaultId: string | null
  // Without the ones that are removed or wait for it.
  stayingAddresses: readonly SavedAddress[]
}

// The address that new orders start with.
export function useDefaultAddress({
  defaultAddressId,
  onDefaultAddressChange,
}: DefaultAddressSettings) {
  const [storedDefaultId, setStoredDefaultId] = useState<string | null>(null)

  let wantedDefaultId = storedDefaultId

  if (defaultAddressId !== undefined) {
    wantedDefaultId = defaultAddressId
  }

  function changeDefault(addressId: string | null) {
    setStoredDefaultId(addressId)
    onDefaultAddressChange?.(addressId)
  }

  return { wantedDefaultId, changeDefault }
}

// While a server thinks about a removal, other addresses can go and another
// default can be chosen. This reads how things are once it has answered.
export function useAddressBookNow(moment: AddressBookMoment) {
  const latestMoment = useRef(moment)

  useEffect(function rememberMoment() {
    latestMoment.current = moment
  })

  return function readMoment() {
    return latestMoment.current
  }
}
