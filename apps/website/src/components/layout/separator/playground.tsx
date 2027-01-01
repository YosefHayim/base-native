import { View } from 'react-native'
import { Label } from 'touchmade/label'
import { Separator } from 'touchmade/separator'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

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
