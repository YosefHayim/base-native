import { GroupedBars } from 'touchmade/grouped-bars'

import copy from '@/copy/grouped-bars.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const ONE_MILLION = 1_000_000

export function GroupedBarsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase line={copy.profitLine} name={copy.profitName} span="half">
          <GroupedBars
            entrance="none"
            label={copy.profitLabel}
            series={copy.profitSeries}
          />
        </ExampleCase>

        <ExampleCase api={copy.sumApi} name={copy.sumName} span="half">
          <GroupedBars
            entrance="none"
            label={copy.sumLabel}
            layout="stacked"
            series={copy.sumSeries}
          />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <GroupedBars
            entrance="none"
            formatValue={writeMillions}
            label={copy.largeLabel}
            series={copy.largeSeries}
            zoomable={false}
          />
        </ExampleCase>

        <ExampleCase line={copy.oneLine} name={copy.oneName} span="half">
          <GroupedBars
            entrance="none"
            label={copy.oneLabel}
            series={copy.oneSeries}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeMillions(amount: number) {
  return copy.millions.replace('{amount}', String(amount / ONE_MILLION))
}
