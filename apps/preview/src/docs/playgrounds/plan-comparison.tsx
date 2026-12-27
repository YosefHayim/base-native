import { PlanComparison } from 'base-native/plan-comparison'

import copy from '@/copy/plan-comparison.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const features = copy.features.slice(0, 4)

export const planComparisonPlayground = createPlayground({
  control: PlanComparison,
  apiRows: copy.api,
  importsByPath: { 'base-native/plan-comparison': { PlanComparison } },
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
