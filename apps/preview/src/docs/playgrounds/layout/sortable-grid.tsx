import { SortableGrid } from 'touchmade/sortable-grid'

import copy from '@/copy/sortable-grid.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const gridWidth = { width: 300, maxWidth: '100%' } as const

export const sortableGridPlayground = createPlayground({
  control: SortableGrid,
  apiRows: copy.api,
  importsByPath: { 'touchmade/sortable-grid': { SortableGrid } },
  start: (
    <SortableGrid
      columns={3}
      cover="large"
      gap={8}
      items={copy.playgroundTiles}
      label={copy.sampleLabel}
      maxItems={9}
      ratio={1}
      removable={true}
      style={gridWidth}
      onItemsChange={changesSetting('items')}
    />
  ),
  kinds: {
    columns: { type: 'number', least: 2, most: 5, step: 1 },
    gap: { type: 'number', least: 0, most: 20, step: 2 },
    maxItems: { type: 'number', least: 5, most: 12, step: 1 },
    ratio: { type: 'number', least: 0.5, most: 2, step: 0.25 },
  },
  dataTypes: { items: 'SortableGridItem[]' },
  leavesOut: ['items', 'defaultItems'],
})
