import { View } from 'react-native'
import { Button } from 'touchmade/button'
import { WheelPicker } from 'touchmade/wheel-picker'

import copy from '@/copy/wheel-picker.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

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
    'touchmade/button': { Button },
    'touchmade/wheel-picker': { WheelPicker },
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
