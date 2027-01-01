import { ScatterChart } from 'touchmade/scatter-chart'

import copy from '@/copy/scatter-chart.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function ScatterChartExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.bubblesApi} name={copy.bubblesName} span="half">
          <ScatterChart
            acrossLabel={copy.bubblesAcross}
            entrance="none"
            formatSize={writeVisitors}
            groups={copy.cafes}
            label={copy.bubblesLabel}
            upLabel={copy.bubblesUp}
          />
        </ExampleCase>

        <ExampleCase line={copy.plainLine} name={copy.plainName} span="half">
          <ScatterChart
            acrossLabel={copy.plainAcross}
            entrance="none"
            groups={copy.leaves}
            label={copy.plainLabel}
            upLabel={copy.plainUp}
          />
        </ExampleCase>

        <ExampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <ScatterChart
            acrossLabel={copy.oneAcross}
            entrance="none"
            groups={copy.days}
            label={copy.oneLabel}
            trend
            upLabel={copy.oneUp}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeVisitors(amount: number) {
  return copy.visitors.replace('{amount}', String(amount))
}
