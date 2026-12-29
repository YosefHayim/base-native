import { StyleSheet } from 'react-native'
import { RateApp } from 'touchmade/rate-app'

import copy from '@/copy/rate-app.json'

export function RateAppCardPicture() {
  return (
    <RateApp
      appName={copy.appName}
      entrance="none"
      store="apple-app-store"
      style={looks.card}
      onOpenStore={doNothing}
      onWriteToUs={doNothing}
    />
  )
}

// The whole card of the list leads to the page of the component.
function doNothing() {}

const looks = StyleSheet.create({
  card: {
    width: 290,
    alignSelf: 'center',
  },
})
