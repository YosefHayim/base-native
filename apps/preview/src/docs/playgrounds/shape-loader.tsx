import { ShapeLoader } from 'base-native/shape-loader'

import copy from '@/copy/shape-loader.json'

import { createPlayground } from '../playground-section/playground'

export const shapeLoaderPlayground = createPlayground({
  control: ShapeLoader,
  apiRows: copy.api,
  importsByPath: { 'base-native/shape-loader': { ShapeLoader } },
  start: <ShapeLoader done={false} size="lg" />,
  leavesOut: ['shapes'],
})
