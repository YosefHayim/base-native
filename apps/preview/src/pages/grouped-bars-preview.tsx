import { GroupedBars } from 'base-native/grouped-bars'

import copy from '@/copy/grouped-bars.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const ONE_MILLION = 1_000_000

export function GroupedBarsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase line={copy.profitLine} name={copy.profitName} span="half">
          <GroupedBars
            entrance="none"
            label={copy.profitLabel}
            series={copy.profitSeries}
          />
        </SampleCase>

        <SampleCase api={copy.sumApi} name={copy.sumName} span="half">
          <GroupedBars
            entrance="none"
            label={copy.sumLabel}
            layout="stacked"
            series={copy.sumSeries}
          />
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <GroupedBars
            entrance="none"
            formatValue={writeMillions}
            label={copy.largeLabel}
            series={copy.largeSeries}
            zoomable={false}
          />
        </SampleCase>

        <SampleCase line={copy.oneLine} name={copy.oneName} span="half">
          <GroupedBars
            entrance="none"
            label={copy.oneLabel}
            series={copy.oneSeries}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function writeMillions(amount: number) {
  return copy.millions.replace('{amount}', String(amount / ONE_MILLION))
}
