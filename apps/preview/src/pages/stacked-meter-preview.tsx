import { StackedMeter } from 'touchmade/stacked-meter'

import copy from '@/copy/stacked-meter.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { writeGigabytes } from './stacked-meter-showcase'

export function StackedMeterPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <SampleCase api={copy.budgetApi} name={copy.budgetName} span="half">
          <StackedMeter
            entrance="none"
            formatAmount={writeDollars}
            label={copy.budgetLabel}
            parts={copy.budget}
            total={1800}
          />
        </SampleCase>

        <SampleCase api={copy.weekApi} name={copy.weekName} span="half">
          <StackedMeter
            defaultValue="meetings"
            entrance="none"
            formatAmount={writeHours}
            label={copy.weekLabel}
            parts={copy.week}
            size="lg"
            total={40}
          />
        </SampleCase>

        <SampleCase api={copy.namesApi} name={copy.namesName} span="half">
          <StackedMeter
            entrance="none"
            label={copy.namesLabel}
            legend="names"
            parts={copy.seats}
            total={180}
          />
        </SampleCase>

        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <StackedMeter
            entrance="none"
            formatAmount={writeGigabytes}
            label={copy.smallLabel}
            legend="none"
            parts={copy.mailbox}
            size="sm"
            total={15}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function writeDollars(amount: number): string {
  return copy.dollars.replace('{amount}', amount.toLocaleString('en-US'))
}

function writeHours(amount: number): string {
  return copy.hours.replace('{amount}', String(amount))
}
