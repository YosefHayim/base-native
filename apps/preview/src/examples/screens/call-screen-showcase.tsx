import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import type { CallKind } from 'touchmade/incoming-call-screen'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/call-screen.json'
import { MessagesPhone } from '@/docs/stages/messages-phone'

export function CallScreenShowcase() {
  const [kind, setKind] = useState<CallKind>('video')

  function chooseKind(nextKind: string) {
    if (nextKind == 'video' || nextKind == 'voice') {
      setKind(nextKind)
    }
  }

  return (
    <View style={styles.showcase}>
      <ToggleGroup
        entrance="none"
        size="sm"
        type="single"
        value={kind}
        variant="outline"
        onValueChange={chooseKind}
      >
        <ToggleGroupItem value="video">{copy.videoChoice}</ToggleGroupItem>
        <ToggleGroupItem value="voice">{copy.voice}</ToggleGroupItem>
      </ToggleGroup>

      <MessagesPhone
        key={kind}
        callKind={kind}
        hint={copy.hint}
        startsAt="call"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  showcase: {
    width: '100%',
    flex: 1,
    minHeight: 0,
    alignItems: 'center',
    gap: 12,
  },
})
