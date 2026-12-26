import { Checkbox } from 'base-native/checkbox'
import { Label } from 'base-native/label'
import { View, type ViewStyle } from 'react-native'

import copy from '@/copy/checkbox.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const labelledRow: ViewStyle = { flexDirection: 'row', gap: 8 }

export const checkboxPlayground = createPlayground({
  control: Checkbox,
  apiRows: copy.api,
  importsByPath: {
    'base-native/checkbox': { Checkbox },
    'base-native/label': { Label },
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
