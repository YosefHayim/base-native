import { ScatterChart } from 'touchmade/scatter-chart'

import copy from '@/copy/scatter-chart.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ScatterChartPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase api={copy.bubblesApi} name={copy.bubblesName} span="half">
          <ScatterChart
            acrossLabel={copy.bubblesAcross}
            entrance="none"
            formatSize={writeVisitors}
            groups={copy.cafes}
            label={copy.bubblesLabel}
            upLabel={copy.bubblesUp}
          />
        </SampleCase>

        <SampleCase line={copy.plainLine} name={copy.plainName} span="half">
          <ScatterChart
            acrossLabel={copy.plainAcross}
            entrance="none"
            groups={copy.leaves}
            label={copy.plainLabel}
            upLabel={copy.plainUp}
          />
        </SampleCase>

        <SampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <ScatterChart
            acrossLabel={copy.oneAcross}
            entrance="none"
            groups={copy.days}
            label={copy.oneLabel}
            trend
            upLabel={copy.oneUp}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function writeVisitors(amount: number) {
  return copy.visitors.replace('{amount}', String(amount))
}
