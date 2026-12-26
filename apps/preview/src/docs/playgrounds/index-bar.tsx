import { IndexBar } from 'base-native/index-bar'

import copy from '@/copy/index-bar.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const listSize = { width: 240 }

export const indexBarPlayground = createPlayground({
  control: IndexBar,
  apiRows: copy.api,
  importsByPath: { 'base-native/index-bar': { IndexBar } },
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
