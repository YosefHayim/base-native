import { View } from 'react-native'
import { Checkbox } from 'touchmade/checkbox'
import { Label } from 'touchmade/label'
import { Textarea } from 'touchmade/textarea'

import copy from '@/copy/label.json'

import { createPlayground } from '@/docs/playground-section/playground'

const labelledField = { width: 300, gap: 8, maxWidth: '100%' } as const

export const labelPlayground = createPlayground({
  control: Label,
  apiRows: copy.api,
  otherKitParts: [Checkbox],
  importsByPath: {
    'touchmade/label': { Label },
    'touchmade/textarea': { Textarea },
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
