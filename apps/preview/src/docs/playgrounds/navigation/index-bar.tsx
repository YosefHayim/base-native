import { IndexBar } from 'touchmade/index-bar'

import copy from '@/copy/index-bar.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const listSize = { width: 240 }

export const indexBarPlayground = createPlayground({
  control: IndexBar,
  apiRows: copy.api,
  importsByPath: { 'touchmade/index-bar': { IndexBar } },
  start: (
    <IndexBar
      groups={copy.showcaseGroups}
      value="A"
      onValueChange={changesSetting('value')}
      style={listSize}
    />
  ),
  leavesOut: ['defaultValue'],
})
