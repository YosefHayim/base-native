import { type PillDose, PillPack } from 'touchmade/pill-pack'

import copy from '@/copy/pill-pack.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const BRICK_RED = '#b8452f'

const dayDoses: PillDose[] = [
  { id: 'morning', label: copy.mixedMorning, state: 'due', shape: 'capsule' },
  { id: 'noon', label: copy.mixedNoon, state: 'due', shape: 'round' },
  { id: 'evening', label: copy.mixedEvening, state: 'due', shape: 'pair' },
  { id: 'night', label: copy.mixedNight, state: 'due', shape: 'softgel' },
]

const antibioticDoses: PillDose[] = [
  {
    id: '06',
    label: '06:00',
    state: 'missed',
    shape: 'capsule',
    color: BRICK_RED,
  },
  {
    id: '14',
    label: '14:00',
    state: 'due',
    shape: 'capsule',
    color: BRICK_RED,
  },
  { id: '22', label: '22:00', shape: 'capsule', color: BRICK_RED },
]

const allergyDoses: PillDose[] = [
  { id: '1', label: '1' },
  { id: '2', label: '2' },
  { id: '3', label: '3' },
  { id: '4', label: '4' },
  { id: '5', label: '5' },
  { id: '6', label: '6' },
  { id: '7', label: '7' },
  { id: '8', label: '8' },
  { id: '9', label: '9' },
  { id: '10', label: '10' },
]

const lastWeekDoses = copy.weekdays.map(function describeDay(weekday) {
  return {
    id: weekday.label,
    label: weekday.label,
    spokenLabel: weekday.name,
    state: 'missed',
  } satisfies PillDose
})

export function PillPackExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.shapeNote} title={copy.shapeTitle}>
        <ExampleCase api={copy.mixedApi} name={copy.mixedName} span="half">
          <PillPack columns={4} doses={dayDoses} label={copy.mixedLabel} />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <PillPack
            columns={3}
            doses={antibioticDoses}
            label={copy.largeLabel}
            size="lg"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.lockNote} title={copy.lockTitle}>
        <ExampleCase api={copy.freeApi} name={copy.freeName} span="half">
          <PillPack
            columns={5}
            defaultValue={['1', '2', '3']}
            doses={allergyDoses}
            label={copy.freeLabel}
            lockWaiting={false}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <PillPack
            defaultValue={['Mon', 'Tue', 'Wed', 'Fri', 'Sat', 'Sun']}
            disabled
            doses={lastWeekDoses}
            label={copy.disabledLabel}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
