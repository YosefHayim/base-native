import { useState } from 'react'
import { StyleSheet } from 'react-native'
import {
  type Address,
  AddressSearch,
  AMERICAN_ADDRESS_FIELDS,
  listMissingParts,
} from 'touchmade/address-search'
import { design } from 'touchmade/design'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'
import { Text } from 'touchmade/text'

import copy from '@/copy/address-search.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'
import { useMyPlace } from '@/place/my-place'
import { UseMyLocation } from '@/place/use-my-location'

import {
  searchExampleAddresses,
  searchNearestAddresses,
} from './address-search-service'

export function AddressSearchShowcase() {
  const [address, setAddress] = useState<Address | null>(null)
  const [status, setStatus] = useState<ButtonStatus>('idle')
  const { place } = useMyPlace()
  const isFinished = isFinishedAddress(address)
  let deliverLabel = copy.unfinished

  if (isFinished) {
    deliverLabel = copy.deliver
  }

  function searchAddresses(search: string) {
    if (place == null) {
      return searchExampleAddresses(search)
    }

    return searchNearestAddresses(search, place)
  }

  async function saveAddress() {
    setStatus('loading')
    await waitLikeANetwork()
    setStatus('done')
  }

  return (
    <ShowcaseSheet>
      <UseMyLocation reason={copy.placeReason} />

      <AddressSearch
        attribution={<Text style={styles.quiet}>{copy.attribution}</Text>}
        entrance="none"
        label={copy.sampleLabel}
        value={address}
        onSearch={searchAddresses}
        onValueChange={setAddress}
      />

      {address == null && <Text style={styles.quiet}>{copy.showcaseTry}</Text>}

      {address != null && (
        <StatusButton
          disabled={isFinished == false}
          words={{ finished: copy.delivered }}
          entrance="none"
          label={deliverLabel}
          size="lg"
          status={status}
          onPress={saveAddress}
          onStatusChange={setStatus}
        />
      )}
    </ShowcaseSheet>
  )
}

function isFinishedAddress(address: Address | null): boolean {
  if (address == null) {
    return false
  }

  return listMissingParts(address, AMERICAN_ADDRESS_FIELDS).length == 0
}

const styles = StyleSheet.create({
  quiet: {
    marginTop: 8,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
