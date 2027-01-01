import { Masonry } from 'touchmade/masonry'

import copy from '@/copy/masonry.json'

import { createPlayground } from '@/docs/playground-section/playground'

const boardWidth = { width: 280, maxWidth: '100%' } as const

export const masonryPlayground = createPlayground({
  control: Masonry,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/masonry': { Masonry },
  },
  start: (
    <Masonry
      columns={2}
      gap={10}
      items={[
        { id: 'peony', title: 'Peonies', ratio: 0.75 },
        { id: 'tulips', title: 'Tulips', ratio: 1.25 },
        { id: 'arch', title: 'Arch', ratio: 0.8 },
        { id: 'table', title: 'Long table', ratio: 1.4 },
      ]}
      style={boardWidth}
    />
  ),
  leavesOut: ['defaultWidth', 'scrollHeight'],
})
