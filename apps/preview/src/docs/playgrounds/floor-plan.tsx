import { FloorPlan } from 'base-native/floor-plan'

import copy from '@/copy/floor-plan.json'

import { createPlayground } from '../playground-section/playground'

export const floorPlanPlayground = createPlayground({
  control: FloorPlan,
  apiRows: copy.api,
  importsByPath: {
    'base-native/floor-plan': { FloorPlan },
  },
  start: <FloorPlan />,
})
