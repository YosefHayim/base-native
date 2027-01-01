import { Switch } from 'touchmade/switch'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import en from '@/en.json'
import copy from './words.json'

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
