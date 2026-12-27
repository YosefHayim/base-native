import { useDesign } from 'base-native/design-provider'
import { type EntrancePreset, entrancePresets } from 'base-native/entrance'
import { StyleSheet, View } from 'react-native'

import { EntranceSign } from '../entrance-signs'

const SIGNS_IN_THE_SAMPLE = 12

export function EntranceSample() {
  const design = useDesign()

  // The first one stands still, so its sign says the least.
  const shownPresets = entrancePresets.slice(1, SIGNS_IN_THE_SAMPLE + 1)

  function showSign(preset: EntrancePreset) {
    return (
      <EntranceSign
        key={preset}
        color={design.foreground}
        preset={preset}
        size={30}
      />
    )
  }

  return <View style={looks.signs}>{shownPresets.map(showSign)}</View>
}

const looks = StyleSheet.create({
  signs: {
    width: 192,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'center',
    columnGap: 24,
    rowGap: 16,
  },
})
