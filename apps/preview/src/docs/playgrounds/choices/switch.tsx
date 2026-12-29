import { Switch } from 'touchmade/switch'

import copy from '@/copy/switch.json'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import en from '@/en.json'

export const switchPlayground = createPlayground({
  control: Switch,
  apiRows: copy.api,
  importsByPath: { 'touchmade/switch': { Switch } },
  start: (
    <Switch
      checked={true}
      label={en.switchLabel}
      onCheckedChange={changesSetting('checked')}
    />
  ),
})
