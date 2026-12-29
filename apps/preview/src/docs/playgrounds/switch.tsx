import { Switch } from 'touchmade/switch'

import copy from '@/copy/switch.json'
import en from '@/en.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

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
