import { SpeedDial } from 'base-native/speed-dial'

import copy from '@/copy/speed-dial.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const looks = {
  dial: { width: 260 },
}

export const speedDialPlayground = createPlayground({
  control: SpeedDial,
  apiRows: copy.api,
  importsByPath: { 'base-native/speed-dial': { SpeedDial } },
  start: (
    <SpeedDial
      buttons={[
        { id: 'search', icon: 'search', label: copy.search },
        { id: 'add', icon: 'plus', label: copy.add },
      ]}
      closeLabel={copy.shutLabel}
      open={false}
      openLabel={copy.openLabel}
      style={looks.dial}
      onOpenChange={changesSetting('open')}
    />
  ),
  leavesOut: ['defaultOpen'],
  dataTypes: { buttons: 'SpeedDialButton[]' },
})
