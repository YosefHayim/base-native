import { AddToCalendar } from 'touchmade/add-to-calendar'

import copy from '@/copy/add-to-calendar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { dinner, endsTooEarly, holiday } from './add-to-calendar-example'

export function AddToCalendarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.choiceNote} title={copy.choiceTitle}>
        <ExampleCase api={copy.threeApi} name={copy.threeName} span="third">
          <AddToCalendar entrance="none" event={dinner} />
        </ExampleCase>
        <ExampleCase api={copy.allApi} name={copy.allName} span="third">
          <AddToCalendar
            calendars={['google', 'outlook-work', 'other']}
            entrance="none"
            event={dinner}
          />
        </ExampleCase>
        <ExampleCase api={copy.oneApi} name={copy.oneName} span="third">
          <AddToCalendar
            calendars={['google']}
            entrance="none"
            event={dinner}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.timeNote} title={copy.timeTitle}>
        <ExampleCase api={copy.dayApi} name={copy.dayName} span="half">
          <AddToCalendar entrance="none" event={holiday} />
        </ExampleCase>
        <ExampleCase api={copy.wrongApi} name={copy.wrongName} span="half">
          <AddToCalendar entrance="none" event={endsTooEarly} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.lookNote} title={copy.lookTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <AddToCalendar
            entrance="none"
            event={dinner}
            size="sm"
            variant="ghost"
          />
        </ExampleCase>
        <ExampleCase api={copy.primaryApi} name={copy.primaryName} span="third">
          <AddToCalendar
            entrance="none"
            event={dinner}
            size="lg"
            variant="primary"
          />
        </ExampleCase>
        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="third"
        >
          <AddToCalendar disabled entrance="none" event={dinner} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
