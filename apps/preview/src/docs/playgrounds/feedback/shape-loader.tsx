import { ShapeLoader } from 'touchmade/shape-loader'

import copy from '@/copy/shape-loader.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const shapeLoaderPlayground = createPlayground({
  control: ShapeLoader,
  apiRows: copy.api,
  importsByPath: { 'touchmade/shape-loader': { ShapeLoader } },
  start: <ShapeLoader done={false} size="lg" />,
  leavesOut: ['shapes'],
})
