import { MoonDial } from 'touchmade/moon-dial'

import copy from '@/copy/moon-dial.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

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
