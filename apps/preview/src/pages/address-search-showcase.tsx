import {
  type Address,
  AddressSearch,
  AMERICAN_ADDRESS_FIELDS,
  listMissingParts,
} from 'base-native/address-search'
import { Button, type ButtonStatus } from 'base-native/button'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/address-search.json'
import { waitLikeANetwork } from '@/docs/example-app'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

import { searchExampleAddresses } from './address-search-service'

export function AddressSearchShowcase() {
  const [address, setAddress] = useState<Address | null>(null)
  const [status, setStatus] = useState<ButtonStatus>('idle')
  const isFinished = isFinishedAddress(address)
  let deliverLabel = copy.unfinished

  if (isFinished) {
    deliverLabel = copy.deliver
  }

  async function saveAddress() {
    setStatus('loading')
    await waitLikeANetwork()
    setStatus('done')
  }

  return (
    <ShowcaseSheet>
      <AddressSearch
        attribution={<Text style={looks.quiet}>{copy.attribution}</Text>}
        entrance="none"
        label={copy.sampleLabel}
        value={address}
        onSearch={searchExampleAddresses}
        onValueChange={setAddress}
      />

      {address == null && <Text style={looks.quiet}>{copy.showcaseTry}</Text>}

      {address != null && (
        <Button
          disabled={isFinished == false}
          doneLabel={copy.delivered}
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

const looks = StyleSheet.create({
  quiet: {
    marginTop: 8,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
