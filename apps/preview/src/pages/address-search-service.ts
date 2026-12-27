import type { AddressSuggestion } from 'base-native/address-search'

import copy from '@/copy/address-search.json'
import { waitLikeANetwork } from '@/docs/example-app'

// Stands in for a map service: every typed word must be in the address.
export async function searchExampleAddresses(
  search: string,
): Promise<readonly AddressSuggestion[]> {
  await waitLikeANetwork()

  const searchedWords = search.toLowerCase().replaceAll(',', '').split(' ')

  return copy.addresses.filter(function hasEveryWord(suggestion) {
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
