import { StyleSheet, View } from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import { type EntrancePreset, entrancePresets } from 'touchmade/entrance'

import { EntranceSign } from '@/docs/stages/entrance-signs'

const SIGNS_IN_THE_CARD_PICTURE = 12

export function EntranceCardPicture() {
  const design = useDesign()

  // The first one stands still, so its sign says the least.
  const shownPresets = entrancePresets.slice(1, SIGNS_IN_THE_CARD_PICTURE + 1)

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

  return <View style={styles.signs}>{shownPresets.map(showSign)}</View>
}

const styles = StyleSheet.create({
  signs: {
    width: 192,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'center',
    columnGap: 24,
    rowGap: 16,
  },
})
