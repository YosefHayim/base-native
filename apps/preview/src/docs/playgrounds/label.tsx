import { Label } from 'base-native/label'
import { Textarea } from 'base-native/textarea'
import { View } from 'react-native'

import copy from '@/copy/label.json'

import { createPlayground } from '../playground-section/playground'

export const labelPlayground = createPlayground({
  control: Label,
  apiRows: copy.api,
  importsByPath: {
    'base-native/label': { Label },
    'base-native/textarea': { Textarea },
    'react-native': { View },
  },
  start: (
    <View style={{ width: 300, gap: 8 }}>
      <Label>{copy.playgroundWords}</Label>
      <Textarea placeholder={copy.playgroundPlaceholder} />
    </View>
  ),
  kinds: { children: { type: 'words' } },
  leavesOut: ['htmlFor'],
})
