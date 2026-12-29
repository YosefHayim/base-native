import { View, type ViewStyle } from 'react-native'
import { Skeleton } from 'touchmade/skeleton'

import copy from '@/copy/skeleton.json'

import { createPlayground } from '@/docs/playground-section/playground'

const personRow: ViewStyle = { flexDirection: 'row', gap: 12 }

const looks = {
  lines: { gap: 8 },
  picture: { width: 40, height: 40 },
  name: { width: 160, height: 16 },
  detail: { width: 110, height: 16 },
}

export const skeletonPlayground = createPlayground({
  control: Skeleton,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/skeleton': { Skeleton },
    'react-native': { View },
  },
  start: (
    <View style={personRow}>
      <Skeleton style={looks.picture} />
      <View style={looks.lines}>
        <Skeleton style={looks.name} />
        <Skeleton style={looks.detail} />
      </View>
    </View>
  ),
})
