import { TimeZoneRibbon } from 'touchmade/time-zone-ribbon'

import copy from '@/copy/time-zone-ribbon.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TimeZoneRibbonExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.daysNote} title={copy.daysTitle}>
        <ExampleCase api={copy.nextDayApi} name={copy.nextDayName} span="half">
          <TimeZoneRibbon
            cities={copy.nextDayCities}
            defaultValue={FIVE_IN_THE_AFTERNOON}
            label={copy.nextDayName}
            words={{ nextDay: copy.friday }}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.previousDayApi}
          name={copy.previousDayName}
          span="half"
        >
          <TimeZoneRibbon
            cities={copy.previousDayCities}
            defaultValue={TEN_IN_THE_MORNING}
            label={copy.previousDayName}
            words={{ dayBefore: copy.wednesday }}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.clockNote} title={copy.clockTitle}>
        <ExampleCase api={copy.twelveApi} name={copy.twelveName} span="half">
          <TimeZoneRibbon
            cities={copy.twelveCities}
            defaultValue={TEN_IN_THE_MORNING}
            hourCycle="h12"
            label={copy.twelveName}
            step={15}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.ownHoursApi}
          name={copy.ownHoursName}
          span="half"
        >
          <TimeZoneRibbon
            cities={copy.ownHoursCities}
            defaultValue={TEN_IN_THE_MORNING}
            label={copy.ownHoursName}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const TEN_IN_THE_MORNING = 600
const FIVE_IN_THE_AFTERNOON = 1020
