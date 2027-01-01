import { FunnelChart } from 'touchmade/funnel-chart'

import copy from '@/copy/funnel-chart.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function FunnelChartExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.shapeNote} title={copy.shapeTitle}>
        <ExampleCase api={copy.fallApi} name={copy.fallName} span="half">
          <FunnelChart
            defaultValue={copy.fallOpen}
            label={copy.fallLabel}
            steps={copy.fallSteps}
          />
        </ExampleCase>

        <ExampleCase api={copy.keepApi} name={copy.keepName} span="half">
          <FunnelChart
            label={copy.keepLabel}
            words={{
              leftBeforeThis: copy.keepLost,
              ofEveryone: copy.keepOfFirst,
            }}
            steps={copy.keepSteps}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
