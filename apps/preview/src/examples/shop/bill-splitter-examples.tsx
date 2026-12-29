import { BillSplitter } from 'touchmade/bill-splitter'

import copy from '@/copy/bill-splitter.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function BillSplitterExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sharesNote} title={copy.sharesTitle}>
        <ExampleCase api={copy.evenApi} name={copy.evenName} span="half">
          <BillSplitter people={copy.evenPeople} total={copy.evenTotal} />
        </ExampleCase>

        <ExampleCase api={copy.thinApi} name={copy.thinName} span="half">
          <BillSplitter
            defaultValue={copy.thinShares}
            people={copy.thinPeople}
            total={copy.thinTotal}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <ExampleCase
          api={copy.currencyApi}
          name={copy.currencyName}
          span="half"
        >
          <BillSplitter
            defaultValue={copy.currencyShares}
            formatAmount={writeYen}
            label={copy.currencyLabel}
            people={copy.currencyPeople}
            step={1000}
            total={copy.currencyTotal}
          />
        </ExampleCase>

        <ExampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <BillSplitter
            defaultValue={copy.manyShares}
            label={copy.manyLabel}
            people={copy.manyPeople}
            total={copy.manyTotal}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeYen(yen: number) {
  return `${copy.currencySign}${yen.toLocaleString('en-US')}`
}
