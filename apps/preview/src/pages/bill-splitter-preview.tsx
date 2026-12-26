import { BillSplitter } from 'base-native/bill-splitter'

import copy from '@/copy/bill-splitter.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function BillSplitterPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sharesNote} title={copy.sharesTitle}>
        <SampleCase api={copy.evenApi} name={copy.evenName} span="half">
          <BillSplitter people={copy.evenPeople} total={copy.evenTotal} />
        </SampleCase>

        <SampleCase api={copy.thinApi} name={copy.thinName} span="half">
          <BillSplitter
            defaultValue={copy.thinShares}
            people={copy.thinPeople}
            total={copy.thinTotal}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <SampleCase api={copy.currencyApi} name={copy.currencyName} span="half">
          <BillSplitter
            defaultValue={copy.currencyShares}
            formatAmount={writeYen}
            label={copy.currencyLabel}
            people={copy.currencyPeople}
            step={1000}
            total={copy.currencyTotal}
          />
        </SampleCase>

        <SampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <BillSplitter
            defaultValue={copy.manyShares}
            label={copy.manyLabel}
            people={copy.manyPeople}
            total={copy.manyTotal}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function writeYen(yen: number) {
  return `${copy.currencySign}${yen.toLocaleString('en-US')}`
}
