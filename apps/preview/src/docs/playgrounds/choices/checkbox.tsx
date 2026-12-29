import { View, type ViewStyle } from 'react-native'
import { Checkbox } from 'touchmade/checkbox'
import { Label } from 'touchmade/label'

import copy from '@/copy/checkbox.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const labelledRow: ViewStyle = { flexDirection: 'row', gap: 8 }

export const checkboxPlayground = createPlayground({
  control: Checkbox,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/checkbox': { Checkbox },
    'touchmade/label': { Label },
    'react-native': { View },
  },
  start: (
    <View style={labelledRow}>
      <Checkbox checked={true} onCheckedChange={changesSetting('checked')} />
      <Label>{copy.acceptLabel}</Label>
    </View>
  ),
  leavesOut: ['checked'],
})
