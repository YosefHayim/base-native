export interface SavedAddress {
  id: string
  // What the person calls it, such as Home, or who gets the parcel.
  name: string
  // As it is written on a parcel in its country, from the first line to the
  // last. Nothing here is reordered, and no line is expected.
  lines: readonly string[]
  // Why nothing can be sent there. Then it can't be chosen.
  problem?: string
}

// There is always one default while there are addresses: the wanted one, or the
// first one once that is gone. Without addresses there is none.
export function readDefaultAddress(
  addresses: readonly SavedAddress[],
  wantedId: string | null,
): SavedAddress | null {
  const wantedAddress = addresses.find(function isWanted(address) {
    return address.id == wantedId
  })

  return wantedAddress ?? addresses[0] ?? null
}

// The address that takes over when this one goes. Null when it was not the
// default, or when it was the last one.
export function readNextDefault(
  addresses: readonly SavedAddress[],
  defaultId: string | null,
  removedId: string,
): SavedAddress | null {
  const defaultAddress = readDefaultAddress(addresses, defaultId)

  if (defaultAddress?.id != removedId) {
    return null
  }

  const otherAddresses = addresses.filter(function staysThere(address) {
    return address.id != removedId
  })

  return readDefaultAddress(otherAddresses, null)
}

export function canSendTo(address: SavedAddress): boolean {
  return address.problem == null
}

// Lines that a form left empty would be gaps in the address.
export function listWrittenLines(address: SavedAddress): string[] {
  return address.lines.filter(function isWritten(line) {
    return line.trim() != ''
  })
}
