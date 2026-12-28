import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/call-screen.json'
import { CallExample } from '@/docs/call-example'
import { ComponentPage } from '@/docs/component-page'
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
  const [kind, setKind] = useState('video')

  function chooseKind(nextKind: string) {
    if (nextKind != '') {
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

      <CallExample hasVideo={kind == 'video'} key={kind} />
    </View>
  )
}

const looks = StyleSheet.create({
  showcase: {
    alignItems: 'center',
    gap: 12,
  },
})
