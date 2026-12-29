import { BarsWithLine } from 'touchmade/bars-with-line'

import copy from '@/copy/bars-with-line.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { monthlySales, writeCents, writeEuros } from './bars-with-line-showcase'

const salesTarget = {
  name: copy.targetName,
  readings: copy.months.map(function readTarget({ label, target }) {
    return { label, amount: target }
  }),
}

export function BarsWithLineExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.sharedApi} name={copy.sharedName} span="half">
          <BarsWithLine
            bars={monthlySales}
            entrance="none"
            formatBars={writeEuros}
            formatLine={writeEuros}
            label={copy.sharedLabel}
            line={salesTarget}
            scale="shared"
          />
        </ExampleCase>

        <ExampleCase line={copy.lossLine} name={copy.lossName} span="half">
          <BarsWithLine
            bars={copy.lossBars}
            entrance="none"
            formatBars={writeEuros}
            formatLine={writeEuros}
            label={copy.lossLabel}
            line={copy.lossTotal}
            scale="shared"
          />
        </ExampleCase>

        <ExampleCase line={copy.gapLine} name={copy.gapName} span="half">
          <BarsWithLine
            bars={copy.gapBars}
            entrance="none"
            formatLine={writeCents}
            label={copy.gapLabel}
            line={copy.gapAverage}
          />
        </ExampleCase>

        <ExampleCase line={copy.firstLine} name={copy.firstName} span="half">
          <BarsWithLine
            bars={copy.firstBars}
            entrance="none"
            formatBars={writeEuros}
            formatLine={writeEuros}
            label={copy.firstLabel}
            line={copy.firstAverage}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
