import { StyleSheet } from 'react-native'
import { RunSplits } from 'touchmade/run-splits'

import { RIVER_RUN } from '@/examples/maps-and-places/run-splits-run'

export function RunSplitsCardPicture() {
  return (
    <RunSplits
      defaultValue={3}
      entrance="none"
      points={RIVER_RUN}
      style={styles.run}
    />
  )
}

const styles = StyleSheet.create({
  run: {
    width: 210,
    alignSelf: 'center',
  },
})
