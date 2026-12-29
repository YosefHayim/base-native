import { DropToAdd } from 'touchmade/drop-to-add'

import copy from '@/copy/drop-to-add.json'

import {
  changesSetting,
  createPlayground,
  runsLine,
} from '@/docs/playground-section/playground'

const stageWidth = { width: 300, maxWidth: '100%' } as const

function createRow() {
  return { id: `new-${Date.now()}`, label: copy.newRow }
}

// The code under the stage shows what it returns.
runsLine(createRow, {
  handlerName: 'createRow',
  line: `return { id: 'pears', label: '${copy.newRow}' }`,
  uses: DropToAdd,
})

export const dropToAddPlayground = createPlayground({
  control: DropToAdd,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/drop-to-add': { DropToAdd },
  },
  start: (
    <DropToAdd
      createItem={createRow}
      items={copy.plainItems}
      label={copy.plainLabel}
      style={stageWidth}
      onItemsChange={changesSetting('items')}
    />
  ),
  leavesOut: ['defaultItems', 'createItem'],
  dataTypes: { items: 'DropToAddItem[]' },
})
