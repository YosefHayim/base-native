import { useSyncExternalStore } from 'react'
import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/thank-you.json'

import { readHasPaymentFailed } from './payment-failed'

function watchNothing() {
  return function stopWatching() {}
}

// The page is built ahead of time, when nobody has tried to pay.
function readNotYet() {
  return false
}

export function FailedNote() {
  const hasFailed = useSyncExternalStore(
    watchNothing,
    readHasPaymentFailed,
    readNotYet,
  )

  if (hasFailed == false) {
    return null
  }

  return (
    <Text role="alert" style={styles.note}>
      {copy.failed}
    </Text>
  )
}

const styles = StyleSheet.create({
  note: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
  },
})
