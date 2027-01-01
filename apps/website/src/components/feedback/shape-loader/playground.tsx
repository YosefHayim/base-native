import { ShapeLoader } from 'touchmade/shape-loader'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const shapeLoaderPlayground = createPlayground({
  control: ShapeLoader,
  apiRows: copy.api,
  importsByPath: { 'touchmade/shape-loader': { ShapeLoader } },
  start: <ShapeLoader done={false} size="lg" />,
  leavesOut: ['shapes'],
})
