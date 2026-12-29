import { StackedMeter } from 'touchmade/stacked-meter'

import copy from '@/copy/stacked-meter.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { writeGigabytes } from './stacked-meter-showcase'

export function StackedMeterExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <ExampleCase api={copy.budgetApi} name={copy.budgetName} span="half">
          <StackedMeter
            entrance="none"
            formatAmount={writeDollars}
            label={copy.budgetLabel}
            parts={copy.budget}
            total={1800}
          />
        </ExampleCase>

        <ExampleCase api={copy.weekApi} name={copy.weekName} span="half">
          <StackedMeter
            defaultValue="meetings"
            entrance="none"
            formatAmount={writeHours}
            label={copy.weekLabel}
            parts={copy.week}
            size="lg"
            total={40}
          />
        </ExampleCase>

        <ExampleCase api={copy.namesApi} name={copy.namesName} span="half">
          <StackedMeter
            entrance="none"
            label={copy.namesLabel}
            legend="names"
            parts={copy.seats}
            total={180}
          />
        </ExampleCase>

        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <StackedMeter
            entrance="none"
            formatAmount={writeGigabytes}
            label={copy.smallLabel}
            legend="none"
            parts={copy.mailbox}
            size="sm"
            total={15}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeDollars(amount: number): string {
  return copy.dollars.replace('{amount}', amount.toLocaleString('en-US'))
}

function writeHours(amount: number): string {
  return copy.hours.replace('{amount}', String(amount))
}
