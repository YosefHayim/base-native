import { ReorderList } from 'base-native/reorder-list'

import copy from '@/copy/reorder-list.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const stageWidth = { width: 300, maxWidth: '100%' } as const

export const reorderListPlayground = createPlayground({
  control: ReorderList,
  apiRows: copy.api,
  importsByPath: {
    'base-native/reorder-list': { ReorderList },
  },
  start: (
    <ReorderList
      items={copy.heightsItems}
      label={copy.heightsLabel}
      layout="handle"
      maxHeight={320}
      onItemsChange={changesSetting('items')}
      style={stageWidth}
    />
  ),
  leavesOut: ['defaultItems'],
  kinds: {
    maxHeight: { type: 'number', least: 160, most: 400, step: 20 },
  },
  dataTypes: { items: 'ReorderListItem[]' },
})
