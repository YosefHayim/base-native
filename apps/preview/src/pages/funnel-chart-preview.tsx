import { FunnelChart } from 'touchmade/funnel-chart'

import copy from '@/copy/funnel-chart.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function FunnelChartPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.shapeNote} title={copy.shapeTitle}>
        <SampleCase api={copy.fallApi} name={copy.fallName} span="half">
          <FunnelChart
            defaultValue={copy.fallOpen}
            label={copy.fallLabel}
            steps={copy.fallSteps}
          />
        </SampleCase>

        <SampleCase api={copy.keepApi} name={copy.keepName} span="half">
          <FunnelChart
            label={copy.keepLabel}
            words={{
              leftBeforeThis: copy.keepLost,
              ofEveryone: copy.keepOfFirst,
            }}
            steps={copy.keepSteps}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
