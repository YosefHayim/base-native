import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import {
  WaitingShutter,
  type WaitingShutterStatus,
} from 'touchmade/waiting-shutter'

import copy from '@/copy/waiting-shutter.json'
import { LoopsFeed } from '@/examples/media/loops-feed'

export function WaitingShutterShowcase() {
  const [status, setStatus] = useState<WaitingShutterStatus>('waiting')

  function closeAgain() {
    setStatus('waiting')
  }

  return (
    <View style={looks.phone}>
      <WaitingShutter
        name={copy.showcase.name}
        onStatusChange={setStatus}
        status={status}
        style={looks.shutter}
      >
        <LoopsFeed />
      </WaitingShutter>

      <View style={looks.footer}>
        {status == 'open' && (
          <Button
            entrance="none"
            label={copy.showcase.again}
            onPress={closeAgain}
            size="sm"
            variant="outline"
          />
        )}
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  phone: {
    width: '100%',
    maxWidth: 340,
    alignSelf: 'center',
  },
  shutter: {
    height: 400,
  },
  footer: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
})
