import { RepeatPicker, type RepeatRule } from 'touchmade/repeat-picker'

import copy from '@/copy/repeat-picker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  endsTooEarly,
  everyLastDay,
  everyLastFriday,
  everyLeapDay,
  everyMonthOnDate,
  everySecondWeek,
  everyThirdDay,
  LAST_FRIDAY,
  LAST_OF_JANUARY,
  LEAP_DAY,
  MONDAY,
  sixTimes,
} from './repeat-picker-example'

interface RepeatCaseProps {
  name: string
  api: string
  startDate: Date
  rule: RepeatRule | null
  disabled?: boolean
}

export function RepeatPickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.rhythmNote} title={copy.rhythmTitle}>
        <RepeatCase
          api={copy.weekApi}
          name={copy.weekName}
          rule={everySecondWeek}
          startDate={MONDAY}
        />
        <RepeatCase
          api={copy.dayApi}
          name={copy.dayName}
          rule={everyThirdDay}
          startDate={MONDAY}
        />
      </ExampleGroup>

      <ExampleGroup note={copy.monthNote} title={copy.monthTitle}>
        <RepeatCase
          api={copy.dateApi}
          name={copy.dateName}
          rule={everyMonthOnDate}
          startDate={LAST_OF_JANUARY}
        />
        <RepeatCase
          api={copy.lastDayApi}
          name={copy.lastDayName}
          rule={everyLastDay}
          startDate={LAST_OF_JANUARY}
        />
        <RepeatCase
          api={copy.lastFridayApi}
          name={copy.lastFridayName}
          rule={everyLastFriday}
          startDate={LAST_FRIDAY}
        />
        <RepeatCase
          api={copy.leapApi}
          name={copy.leapName}
          rule={everyLeapDay}
          startDate={LEAP_DAY}
        />
      </ExampleGroup>

      <ExampleGroup note={copy.endNote} title={copy.endTitle}>
        <RepeatCase
          api={copy.countApi}
          name={copy.countName}
          rule={sixTimes}
          startDate={MONDAY}
        />
        <RepeatCase
          api={copy.problemApi}
          name={copy.problemName}
          rule={endsTooEarly}
          startDate={MONDAY}
        />
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <RepeatCase
          api={copy.offApi}
          name={copy.offName}
          rule={null}
          startDate={MONDAY}
        />
        <RepeatCase
          disabled
          api={copy.disabledApi}
          name={copy.disabledName}
          rule={everySecondWeek}
          startDate={MONDAY}
        />
      </ExampleGroup>
    </ExampleBoard>
  )
}

function RepeatCase({
  name,
  api,
  startDate,
  rule,
  disabled = false,
}: RepeatCaseProps) {
  return (
    <ExampleCase api={api} name={name} span="half">
      <RepeatPicker
        defaultValue={rule}
        disabled={disabled}
        entrance="none"
        startDate={startDate}
      />
    </ExampleCase>
  )
}
