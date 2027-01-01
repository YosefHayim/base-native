import type { AddressSuggestion } from 'touchmade/address-search'

import copy from '@/copy/address-search.json'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'
import { measureMeters, type Place, writeDistance } from '@/place/geography'

interface KnownAddress extends AddressSuggestion {
  place: Place
}

const knownAddresses: readonly KnownAddress[] = copy.addresses

// Stands in for a map service: every typed word must be in the address.
export async function searchExampleAddresses(
  search: string,
): Promise<readonly AddressSuggestion[]> {
  await waitLikeANetwork()

  return findAddresses(search)
}

// The nearest first, as a map service answers when it knows where you are.
export async function searchNearestAddresses(
  search: string,
  place: Place,
): Promise<readonly AddressSuggestion[]> {
  await waitLikeANetwork()

  return sortByDistance(findAddresses(search), place)
}

export function sortByDistance(
  addresses: readonly KnownAddress[],
  place: Place,
): AddressSuggestion[] {
  const measuredAddresses = addresses.map(function measure(address) {
    return { address, meters: measureMeters(place, address.place) }
  })

  measuredAddresses.sort(function byDistance(measured, otherMeasured) {
    return measured.meters - otherMeasured.meters
  })

  return measuredAddresses.map(function writeItsDistance({ address, meters }) {
    return { ...address, distance: writeDistance(meters) }
  })
}

function findAddresses(search: string): readonly KnownAddress[] {
  const searchedWords = search.toLowerCase().replaceAll(',', '').split(' ')

  return knownAddresses.filter(function hasEveryWord(suggestion) {
    const words = `${suggestion.title} ${suggestion.description}`.toLowerCase()

    return searchedWords.every(function isInWords(searchedWord) {
      return words.includes(searchedWord)
    })
  })
}

export async function findNoAddresses(): Promise<readonly AddressSuggestion[]> {
  await waitLikeANetwork()

  return []
}

export async function failToSearch(): Promise<readonly AddressSuggestion[]> {
  await waitLikeANetwork()

  throw new Error(copy.playgroundFails)
}
