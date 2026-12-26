import { ReorderList } from 'base-native/reorder-list'

import copy from '@/copy/reorder-list.json'

import { createPlayground } from '../playground-section/playground'

export const reorderListPlayground = createPlayground({
  control: ReorderList,
  apiRows: copy.api,
  importsByPath: {
    'base-native/reorder-list': { ReorderList },
  },
  start: <ReorderList />,
})
