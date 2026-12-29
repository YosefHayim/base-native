import { TimeZoneRibbon } from 'touchmade/time-zone-ribbon'

import copy from '@/copy/time-zone-ribbon.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TimeZoneRibbonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.daysNote} title={copy.daysTitle}>
        <SampleCase api={copy.nextDayApi} name={copy.nextDayName} span="half">
          <TimeZoneRibbon
            cities={copy.nextDayCities}
            defaultValue={FIVE_IN_THE_AFTERNOON}
            label={copy.nextDayName}
            words={{ nextDay: copy.friday }}
          />
        </SampleCase>

        <SampleCase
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
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.clockNote} title={copy.clockTitle}>
        <SampleCase api={copy.twelveApi} name={copy.twelveName} span="half">
          <TimeZoneRibbon
            cities={copy.twelveCities}
            defaultValue={TEN_IN_THE_MORNING}
            hourCycle="h12"
            label={copy.twelveName}
            step={15}
          />
        </SampleCase>

        <SampleCase api={copy.ownHoursApi} name={copy.ownHoursName} span="half">
          <TimeZoneRibbon
            cities={copy.ownHoursCities}
            defaultValue={TEN_IN_THE_MORNING}
            label={copy.ownHoursName}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const TEN_IN_THE_MORNING = 600
const FIVE_IN_THE_AFTERNOON = 1020
