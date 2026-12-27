import { Icon } from 'base-native/icon'
import {
  type ProfilePerson,
  ProfileScreen,
  type ProfileWords,
} from 'base-native/profile-screen'
import type { ScreenInsets } from 'base-native/screen-frame'
import { ScreenRow, ScreenRowGroup } from 'base-native/screen-row'
import { StreakMap } from 'base-native/streak-map'

import copy from '@/copy/profile-screen.json'

interface ProfileExampleProps {
  person?: ProfilePerson
  words?: Partial<ProfileWords>
  insets?: ScreenInsets
  onBack?: () => void
  onEdit?: () => void
  onShare?: () => void
}

const LAST_DAY = new Date(2027, 5, 11)
const DAYS_SHOWN = 118

function doNothing() {}

// A potter's own page: how often she works, what came out of the kiln, where she is.
export function ProfileExample({
  person = copy.person,
  words,
  insets,
  onBack = doNothing,
  onEdit = doNothing,
  onShare = doNothing,
}: ProfileExampleProps) {
  return (
    <ProfileScreen
      insets={insets}
      numberEffect="count"
      numbers={copy.numbers}
      person={person}
      sections={[
        {
          id: 'days',
          title: copy.days.title,
          children: (
            <StreakMap days={workedHours} label={copy.days.label} size="md" />
          ),
        },
        {
          id: 'firings',
          title: copy.firings.title,
          children: (
            <ScreenRowGroup>
              {copy.firings.rows.map(function drawFiring(firing) {
                return (
                  <ScreenRow
                    key={firing.id}
                    line={firing.line}
                    title={firing.title}
                    value={firing.value}
                    onPress={doNothing}
                  />
                )
              })}
            </ScreenRowGroup>
          ),
        },
        {
          id: 'about',
          title: copy.about.title,
          children: (
            <ScreenRowGroup>
              <ScreenRow
                sign={<Icon height={22} name="place" width={22} />}
                title={copy.about.rows[0]?.title ?? ''}
              />
              <ScreenRow
                sign={<Icon height={22} name="globe" width={22} />}
                title={copy.about.rows[1]?.title ?? ''}
                onPress={doNothing}
              />
              <ScreenRow
                sign={<Icon height={22} name="calendar" width={22} />}
                title={copy.about.rows[2]?.title ?? ''}
              />
            </ScreenRowGroup>
          ),
        },
      ]}
      words={words}
      onBack={onBack}
      onEdit={onEdit}
      onShare={onShare}
    />
  )
}

function listWorkedHours() {
  const hoursByDay: Record<string, number> = {}

  for (const daysBack of new Array(DAYS_SHOWN).keys()) {
    const day = new Date(LAST_DAY)

    day.setDate(day.getDate() - daysBack)

    const month = String(day.getMonth() + 1).padStart(2, '0')
    const date = String(day.getDate()).padStart(2, '0')
    const hours = copy.days.hours[daysBack % copy.days.hours.length]

    hoursByDay[`${day.getFullYear()}-${month}-${date}`] = hours ?? 0
  }

  return hoursByDay
}

const workedHours = listWorkedHours()
