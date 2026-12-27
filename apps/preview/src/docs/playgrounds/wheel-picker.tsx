import { Button } from 'base-native/button'
import { WheelPicker } from 'base-native/wheel-picker'
import { View } from 'react-native'

import copy from '@/copy/wheel-picker.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const openPicker = changesSettingTo('open', true, 'handleOpenPress')

const pickerLabels = {
  title: copy.showcasePickerTitle,
  cancel: copy.cancel,
  confirm: copy.confirm,
}

const buttonAndPicker = { width: 316, gap: 12, maxWidth: '100%' } as const

export const wheelPickerPlayground = createPlayground({
  control: WheelPicker,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/wheel-picker': { WheelPicker },
    'react-native': { View },
  },
  start: (
    <View style={buttonAndPicker}>
      <Button label={copy.showcaseChange} onPress={openPicker} />
      <WheelPicker
        columns={copy.playgroundColumns}
        labels={pickerLabels}
        open={true}
        onOpenChange={changesSetting('open')}
      />
    </View>
  ),
})
