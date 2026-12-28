import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import type { CallKind } from 'touchmade/incoming-call-screen'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/call-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { MessagesPhone } from '@/docs/messages-phone'
import { callScreenPlayground } from '@/docs/playgrounds/call-screen'
import { describeWords } from '@/docs/screen-words'

import { CallScreenPreview } from './call-screen-preview'

export function CallScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={callScreenPlayground}
      previewPath="/preview/call-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('CallWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CallNoa />}
      title={copy.title}
    >
      <CallScreenPreview />
    </ComponentPage>
  )
}

function CallNoa() {
  const [kind, setKind] = useState<CallKind>('video')

  function chooseKind(nextKind: string) {
    if (nextKind == 'video' || nextKind == 'voice') {
      setKind(nextKind)
    }
  }

  return (
    <View style={looks.showcase}>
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

const looks = StyleSheet.create({
  showcase: {
    width: '100%',
    flex: 1,
    minHeight: 0,
    alignItems: 'center',
    gap: 12,
  },
})
