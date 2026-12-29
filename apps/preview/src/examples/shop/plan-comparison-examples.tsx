import { PlanComparison } from 'touchmade/plan-comparison'

import copy from '@/copy/plan-comparison.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function PlanComparisonExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <ExampleCase api={copy.wideApi} name={copy.wideName} span="full">
          <PlanComparison
            defaultValue={copy.wideStart}
            features={copy.wideFeatures}
            label={copy.wideLabel}
            plans={copy.widePlans}
          />
        </ExampleCase>

        <ExampleCase api={copy.twoApi} name={copy.twoName} span="half">
          <PlanComparison
            words={{ onlyDifferences: copy.twoDifferences }}
            features={copy.twoFeatures}
            label={copy.twoLabel}
            plans={copy.twoPlans}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.differentApi}
          name={copy.differentName}
          span="half"
        >
          <PlanComparison
            defaultDifferencesOnly
            features={copy.features}
            label={copy.showcaseLabel}
            plans={copy.plans}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
