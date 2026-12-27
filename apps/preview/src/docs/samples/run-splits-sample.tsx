import { RunSplits } from 'base-native/run-splits'
import { StyleSheet } from 'react-native'

import { RIVER_RUN } from '@/pages/run-splits-run'

export function RunSplitsSample() {
  return (
    <RunSplits
      defaultValue={3}
      entrance="none"
      points={RIVER_RUN}
      style={looks.run}
    />
  )
}

const looks = StyleSheet.create({
  run: {
    width: 210,
    alignSelf: 'center',
  },
})
