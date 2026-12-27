import { design } from 'base-native/design'
import { SpeedDial, type SpeedDialButton } from 'base-native/speed-dial'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/speed-dial.json'

import { FittedSample } from './sample-frame'

export function SpeedDialSample() {
  return (
    <FittedSample sampleHeight={dialSampleHeight} sampleWidth={dialSampleWidth}>
      <View style={looks.screen}>
        <SpeedDial
          buttons={dialButtons}
          entrance="none"
          open
          openLabel={copy.openLabel}
          closeLabel={copy.shutLabel}
        />
      </View>
    </FittedSample>
  )
}

const dialSampleWidth = 224
const dialSampleHeight = 184

const looks = StyleSheet.create({
  // The open dial is taller than the sample, so it hangs from the bottom edge.
  screen: {
    height: dialSampleHeight,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderRadius: design.radiusLarge,
  },
})

const dialButtons: readonly SpeedDialButton[] = [
  { id: 'search', icon: 'search', label: copy.search },
  { id: 'add', icon: 'plus', label: copy.add },
]
