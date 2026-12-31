import { useState } from 'react'
import { View } from 'react-native'
import { Button } from 'touchmade/button'

import { type KitAddress, readKitAddress } from '@/app-kit/kit-address'
import { DesignEditor } from '@/design-editor/editor'

interface SharedEditorProps {
  address: KitAddress
}

export const docsButton = 'A button of the docs'

// Parts of the Design page are scripts of their own, which have to arrive first.
export const SCRIPT_WAIT = { timeout: 10_000 }

// The editor of the Design page, opened with an address that somebody shared.
export function SharedEditor({ address }: SharedEditorProps) {
  const [kit, setKit] = useState(function readFirstKit() {
    return readKitAddress(address).kit
  })

  return (
    <View>
      <Button entrance="none" label={docsButton} />
      <DesignEditor kit={kit} onKitChange={setKit} />
    </View>
  )
}
