import { WaterfallChart, type WaterfallStep } from 'touchmade/waterfall-chart'

import copy from '@/copy/waterfall-chart.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { writeEuros } from './waterfall-chart-showcase'

const RISING_GREEN = '#0f8a5f'
const FALLING_RED = '#d1435b'

const quarterSteps: readonly WaterfallStep[] = [
  copy.totalSales,
  copy.totalGoods,
  { name: copy.totalGross, total: true },
  copy.totalWages,
  copy.totalOther,
]

const quarterWords = { end: copy.totalEnd }
const memberWords = { end: copy.colorsEnd }

export function WaterfallChartPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase line={copy.crossLine} name={copy.crossName} span="half">
          <WaterfallChart
            entrance="none"
            formatValue={writeEuros}
            label={copy.crossLabel}
            start={copy.crossStart}
            steps={copy.crossSteps}
          />
        </SampleCase>

        <SampleCase api={copy.totalApi} name={copy.totalName} span="half">
          <WaterfallChart
            entrance="none"
            formatValue={writeEuros}
            label={copy.totalLabel}
            steps={quarterSteps}
            words={quarterWords}
          />
        </SampleCase>

        <SampleCase api={copy.colorsApi} name={copy.colorsName} span="half">
          <WaterfallChart
            entrance="none"
            fallingColor={FALLING_RED}
            label={copy.colorsLabel}
            risingColor={RISING_GREEN}
            start={copy.colorsStart}
            steps={copy.colorsSteps}
            words={memberWords}
          />
        </SampleCase>

        <SampleCase line={copy.oneLine} name={copy.oneName} span="half">
          <WaterfallChart
            entrance="none"
            formatValue={writeEuros}
            label={copy.oneLabel}
            steps={copy.oneSteps}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
