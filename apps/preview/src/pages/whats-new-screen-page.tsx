import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { ScreenButton } from 'touchmade/screen-button'
import { ScreenFrame } from 'touchmade/screen-frame'

import copy from '@/copy/whats-new-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { whatsNewScreenPlayground } from '@/docs/playgrounds/whats-new-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { ExampleNews, WhatsNewScreenPreview } from './whats-new-screen-preview'

export function WhatsNewScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={whatsNewScreenPlayground}
      previewPath="/preview/whats-new-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('WhatsNewWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <NewsWithPlaces />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <WhatsNewScreenPreview />
    </ComponentPage>
  )
}

// The news stay under the open place, so they remember what was seen.
function NewsWithPlaces() {
  const [openPlace, setOpenPlace] = useState<string | null>(null)

  function closePlace() {
    setOpenPlace(null)
  }

  return (
    <View style={looks.whole}>
      <ExampleNews onOpenPlace={setOpenPlace} />

      {openPlace != null && (
        <View style={looks.place}>
          <ScreenFrame
            footer={
              <ScreenButton label={copy.backToNews} onPress={closePlace} />
            }
            line={copy.placeLine}
            title={openPlace}
            onBack={closePlace}
          />
        </View>
      )}
    </View>
  )
}

const looks = StyleSheet.create({
  whole: {
    flex: 1,
  },
  place: {
    ...StyleSheet.absoluteFill,
  },
})
