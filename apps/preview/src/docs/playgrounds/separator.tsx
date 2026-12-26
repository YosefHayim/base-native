import { Label } from 'base-native/label'
import { Separator } from 'base-native/separator'
import { View } from 'react-native'

import copy from '@/copy/separator.json'

import { createPlayground } from '../playground-section/playground'

const looks = {
  notes: { width: 220, gap: 12 },
}

export const separatorPlayground = createPlayground({
  control: Separator,
  apiRows: copy.api,
  importsByPath: {
    'base-native/label': { Label },
    'base-native/separator': { Separator },
    'react-native': { View },
  },
  start: (
    <View style={looks.notes}>
      <Label>{copy.earlierLabel}</Label>
      <Separator />
      <Label>{copy.pinnedLabel}</Label>
    </View>
  ),
})
