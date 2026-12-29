import { View } from 'react-native'
import { Label } from 'touchmade/label'
import { Separator } from 'touchmade/separator'

import copy from '@/copy/separator.json'

import { createPlayground } from '@/docs/playground-section/playground'

const looks = {
  bill: { width: 220, gap: 12 },
}

export const separatorPlayground = createPlayground({
  control: Separator,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/label': { Label },
    'touchmade/separator': { Separator },
    'react-native': { View },
  },
  start: (
    <View style={looks.bill}>
      <Label>{copy.aboveLine}</Label>
      <Separator />
      <Label>{copy.belowLine}</Label>
    </View>
  ),
})
