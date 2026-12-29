import { BarsWithLine } from 'touchmade/bars-with-line'

import copy from '@/copy/bars-with-line.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { monthlySales, writeCents, writeEuros } from './bars-with-line-showcase'

const salesTarget = {
  name: copy.targetName,
  readings: copy.months.map(function readTarget({ label, target }) {
    return { label, amount: target }
  }),
}

export function BarsWithLinePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase api={copy.sharedApi} name={copy.sharedName} span="half">
          <BarsWithLine
            bars={monthlySales}
            entrance="none"
            formatBars={writeEuros}
            formatLine={writeEuros}
            label={copy.sharedLabel}
            line={salesTarget}
            scale="shared"
          />
        </SampleCase>

        <SampleCase line={copy.lossLine} name={copy.lossName} span="half">
          <BarsWithLine
            bars={copy.lossBars}
            entrance="none"
            formatBars={writeEuros}
            formatLine={writeEuros}
            label={copy.lossLabel}
            line={copy.lossTotal}
            scale="shared"
          />
        </SampleCase>

        <SampleCase line={copy.gapLine} name={copy.gapName} span="half">
          <BarsWithLine
            bars={copy.gapBars}
            entrance="none"
            formatLine={writeCents}
            label={copy.gapLabel}
            line={copy.gapAverage}
          />
        </SampleCase>

        <SampleCase line={copy.firstLine} name={copy.firstName} span="half">
          <BarsWithLine
            bars={copy.firstBars}
            entrance="none"
            formatBars={writeEuros}
            formatLine={writeEuros}
            label={copy.firstLabel}
            line={copy.firstAverage}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
