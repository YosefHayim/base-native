import { WaterfallChart, type WaterfallStep } from 'touchmade/waterfall-chart'

import copy from '@/copy/waterfall-chart.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

export function WaterfallChartExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase line={copy.crossLine} name={copy.crossName} span="half">
          <WaterfallChart
            entrance="none"
            formatValue={writeEuros}
            label={copy.crossLabel}
            start={copy.crossStart}
            steps={copy.crossSteps}
          />
        </ExampleCase>

        <ExampleCase api={copy.totalApi} name={copy.totalName} span="half">
          <WaterfallChart
            entrance="none"
            formatValue={writeEuros}
            label={copy.totalLabel}
            steps={quarterSteps}
            words={quarterWords}
          />
        </ExampleCase>

        <ExampleCase api={copy.colorsApi} name={copy.colorsName} span="half">
          <WaterfallChart
            entrance="none"
            fallingColor={FALLING_RED}
            label={copy.colorsLabel}
            risingColor={RISING_GREEN}
            start={copy.colorsStart}
            steps={copy.colorsSteps}
            words={memberWords}
          />
        </ExampleCase>

        <ExampleCase line={copy.oneLine} name={copy.oneName} span="half">
          <WaterfallChart
            entrance="none"
            formatValue={writeEuros}
            label={copy.oneLabel}
            steps={copy.oneSteps}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
