import { ReorderList } from 'touchmade/reorder-list'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const stageWidth = { width: 300, maxWidth: '100%' } as const

export const reorderListPlayground = createPlayground({
  control: ReorderList,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/reorder-list': { ReorderList },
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
