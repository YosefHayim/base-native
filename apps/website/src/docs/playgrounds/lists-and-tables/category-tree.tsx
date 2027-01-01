import { Button } from 'touchmade/button'
import { CategoryTree } from 'touchmade/category-tree'

import copy from '@/copy/category-tree.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const categoryTreePlayground = createPlayground({
  control: CategoryTree,
  apiRows: copy.api,
  otherKitParts: [Button],
  importsByPath: { 'touchmade/category-tree': { CategoryTree } },
  start: (
    <CategoryTree
      categories={copy.categories}
      label={copy.treeLabel}
      open={copy.startOpen}
      value={copy.startPicked}
      onOpenChange={changesSetting('open')}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue', 'defaultOpen'],
  dataTypes: { open: 'readonly string[]', value: 'readonly string[]' },
})
