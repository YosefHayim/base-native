import { CandlestickChart } from 'touchmade/candlestick-chart'

import copy from '@/copy/candlestick-chart.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { harbourDays } from './candlestick-chart-days'
import { writeEuros } from './candlestick-chart-showcase'

const RISING_GREEN = '#0f8a5f'
const FALLING_RED = '#d1435b'

export function CandlestickChartExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.colorsApi} name={copy.colorsName} span="half">
          <CandlestickChart
            days={harbourDays}
            entrance="none"
            fallingColor={FALLING_RED}
            formatValue={writeEuros}
            label={copy.colorsLabel}
            risingColor={RISING_GREEN}
            span={30}
          />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <CandlestickChart
            days={copy.largeDays}
            entrance="none"
            formatValue={writeThousands}
            label={copy.largeLabel}
          />
        </ExampleCase>

        <ExampleCase line={copy.powerLine} name={copy.powerName} span="half">
          <CandlestickChart
            days={copy.powerDays}
            entrance="none"
            formatValue={writeEuros}
            label={copy.powerLabel}
          />
        </ExampleCase>

        <ExampleCase line={copy.firstLine} name={copy.firstName} span="half">
          <CandlestickChart
            days={copy.firstDays}
            entrance="none"
            formatValue={writeEuros}
            label={copy.firstLabel}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeThousands(amount: number) {
  return amount.toLocaleString('en-GB')
}
