import { PlanComparison } from 'touchmade/plan-comparison'

import copy from '@/copy/plan-comparison.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const features = copy.features.slice(0, 4)

export const planComparisonPlayground = createPlayground({
  control: PlanComparison,
  apiRows: copy.api,
  importsByPath: { 'touchmade/plan-comparison': { PlanComparison } },
  start: (
    <PlanComparison
      features={features}
      label={copy.sampleLabel}
      onValueChange={changesSetting('value')}
      plans={copy.plans}
      value={copy.startPlan}
    />
  ),
  leavesOut: ['defaultValue'],
  isWide: true,
})
