import { Label } from 'base-native/label'
import { Textarea } from 'base-native/textarea'
import { View } from 'react-native'

import copy from '@/copy/label.json'

import { createPlayground } from '../playground-section/playground'

const labelledField = { width: 300, gap: 8, maxWidth: '100%' } as const

export const labelPlayground = createPlayground({
  control: Label,
  apiRows: copy.api,
  importsByPath: {
    'base-native/label': { Label },
    'base-native/textarea': { Textarea },
    'react-native': { View },
  },
  start: (
    <View style={labelledField}>
      <Label>{copy.playgroundWords}</Label>
      <Textarea placeholder={copy.playgroundPlaceholder} />
    </View>
  ),
  kinds: { children: { type: 'words' } },
  leavesOut: ['htmlFor'],
})
