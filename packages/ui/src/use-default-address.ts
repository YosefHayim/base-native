import { useRef, useState } from 'react'

interface DefaultAddressSettings {
  defaultAddressId: string | null | undefined
  onDefaultAddressChange: ((addressId: string | null) => void) | undefined
}

// The address that new orders start with, and how often it was changed. The
// server may confirm a removal after somebody has chosen another default.
export function useDefaultAddress({
  defaultAddressId,
  onDefaultAddressChange,
}: DefaultAddressSettings) {
  const [storedDefaultId, setStoredDefaultId] = useState<string | null>(null)
  const changeCount = useRef(0)

  let wantedDefaultId = storedDefaultId

  if (defaultAddressId !== undefined) {
    wantedDefaultId = defaultAddressId
  }

  function changeDefault(addressId: string | null) {
    changeCount.current += 1
    setStoredDefaultId(addressId)
    onDefaultAddressChange?.(addressId)
  }

  function countDefaultChanges() {
    return changeCount.current
  }

  return { wantedDefaultId, changeDefault, countDefaultChanges }
}
