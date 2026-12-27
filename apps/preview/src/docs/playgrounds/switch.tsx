import { Switch } from 'touchmade/switch'

import en from '@/en.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const switchPlayground = createPlayground({
  control: Switch,
  apiRows: en.switchApi,
  importsByPath: { 'touchmade/switch': { Switch } },
  start: (
    <Switch
      checked={true}
      label={en.switchLabel}
      onCheckedChange={changesSetting('checked')}
    />
  ),
})
