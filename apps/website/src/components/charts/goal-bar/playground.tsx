import { GoalBar } from 'touchmade/goal-bar'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

const chartWidth = { width: 280 }

export const goalBarPlayground = createPlayground({
  control: GoalBar,
  apiRows: copy.api,
  importsByPath: { 'touchmade/goal-bar': { GoalBar } },
  start: (
    <GoalBar
      goals={copy.sampleGoals}
      label={copy.sampleLabel}
      style={chartWidth}
    />
  ),
})
