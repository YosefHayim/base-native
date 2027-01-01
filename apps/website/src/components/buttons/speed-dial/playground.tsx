import { SpeedDial } from 'touchmade/speed-dial'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const looks = {
  dial: { width: 260 },
}

export const speedDialPlayground = createPlayground({
  control: SpeedDial,
  apiRows: copy.api,
  importsByPath: { 'touchmade/speed-dial': { SpeedDial } },
  start: (
    <SpeedDial
      buttons={[
        { icon: 'search', label: copy.search },
        { icon: 'plus', label: copy.add },
      ]}
      open={false}
      style={looks.dial}
      onOpenChange={changesSetting('open')}
    />
  ),
  leavesOut: ['defaultOpen'],
  dataTypes: { buttons: 'SpeedDialButton[]' },
})
