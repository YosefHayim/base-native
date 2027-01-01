import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { ScreenButton } from 'touchmade/parts/screen-button'
import { ScreenFrame } from 'touchmade/parts/screen-frame'

import copy from '@/copy/whats-new-screen.json'
import { ScreenPhone } from '@/docs/stages/screen-phone'
import { ExampleNews } from '@/examples/screens/whats-new-screen-examples'

export function WhatsNewScreenShowcase() {
  return (
    <ScreenPhone hint={copy.hint}>
      <NewsWithPlaces />
    </ScreenPhone>
  )
}

// The news stay under the open place, so they remember what was seen.
function NewsWithPlaces() {
  const [openPlace, setOpenPlace] = useState<string | null>(null)

  function closePlace() {
    setOpenPlace(null)
  }

  return (
    <View style={styles.whole}>
      <ExampleNews onOpenPlace={setOpenPlace} />

      {openPlace != null && (
        <View style={styles.place}>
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

const styles = StyleSheet.create({
  whole: {
    flex: 1,
  },
  place: {
    ...StyleSheet.absoluteFill,
  },
})
