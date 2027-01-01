import { MoonDial } from 'touchmade/moon-dial'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const chosenNight = new Date(2026, 7, 20)

export const moonDialPlayground = createPlayground({
  control: MoonDial,
  apiRows: copy.api,
  importsByPath: { 'touchmade/moon-dial': { MoonDial } },
  start: (
    <MoonDial
      hemisphere="north"
      onValueChange={changesSetting('value')}
      value={chosenNight}
    />
  ),
  leavesOut: ['defaultValue', 'locale'],
})
