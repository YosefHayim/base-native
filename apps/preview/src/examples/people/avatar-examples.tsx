import { StyleSheet, View } from 'react-native'
import {
  Avatar,
  AvatarBadge,
  type AvatarDrawingFamily,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  type Presence,
} from 'touchmade/avatar'
import { cutPeople } from 'touchmade/people-cut'
import { inkPeople } from 'touchmade/people-ink'
import { softPeople } from 'touchmade/people-soft'

import copy from '@/copy/avatar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { PeopleRow } from '@/docs/example-apps/people-row'
import { AvatarPlanExamples } from './avatar-plan-examples'

interface FamilyExampleProps {
  drawing: AvatarDrawingFamily
}

function FamilyExample({ drawing }: FamilyExampleProps) {
  return (
    <View style={styles.people}>
      {copy.samplePeople.map(function showPerson(name) {
        return (
          <Avatar
            drawing={drawing}
            entrance="none"
            key={name}
            name={name}
            size="lg"
          />
        )
      })}
    </View>
  )
}

function AvatarGroupExample() {
  return (
    <AvatarGroup>
      {copy.samplePeople.slice(0, 3).map(function showPerson(name) {
        return <Avatar entrance="none" key={name} name={name} />
      })}

      <AvatarGroupCount>{copy.extraCount}</AvatarGroupCount>
    </AvatarGroup>
  )
}

interface PresentPerson {
  name: string
  presence: Presence
}

const PRESENT_PEOPLE: readonly PresentPerson[] = [
  { name: 'Maya Levin', presence: 'online' },
  { name: 'Omar Haddad', presence: 'busy' },
  { name: 'Elena Rossi', presence: 'away' },
  { name: 'Noa Kim', presence: 'offline' },
]

const AVATAR_SIZES = ['sm', 'md', 'lg', 'xl'] as const

function showPresence({ name, presence }: PresentPerson) {
  return (
    <Avatar
      entrance="none"
      key={name}
      name={name}
      presence={presence}
      size="lg"
    />
  )
}

function showPresenceSize(size: (typeof AVATAR_SIZES)[number]) {
  return (
    <Avatar
      entrance="none"
      key={size}
      name={copy.badgePerson}
      presence="busy"
      size={size}
    />
  )
}

export function AvatarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.drawingsNote} title={copy.drawingsTitle}>
        <ExampleCase api={copy.peopleApi} name={copy.showcaseFaces} span="half">
          <FamilyExample drawing="people" />
        </ExampleCase>

        <ExampleCase
          api={copy.animalsApi}
          name={copy.showcaseAnimals}
          span="half"
        >
          <FamilyExample drawing="animals" />
        </ExampleCase>

        <ExampleCase api={copy.formsApi} name={copy.showcaseForms} span="half">
          <FamilyExample drawing="forms" />
        </ExampleCase>

        <ExampleCase
          api={copy.worldsApi}
          name={copy.showcaseWorlds}
          span="half"
        >
          <FamilyExample drawing="worlds" />
        </ExampleCase>

        <ExampleCase
          api={copy.signalsApi}
          name={copy.showcaseSignals}
          span="half"
        >
          <FamilyExample drawing="signals" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.looksNote} title={copy.looksTitle}>
        <ExampleCase api={copy.softApi} name={copy.softName} span="half">
          <PeopleRow people={softPeople} size="lg" />
        </ExampleCase>

        <ExampleCase api={copy.cutApi} name={copy.cutName} span="half">
          <PeopleRow people={cutPeople} size="lg" />
        </ExampleCase>

        <ExampleCase api={copy.inkApi} name={copy.inkName} span="half">
          <PeopleRow people={inkPeople} size="lg" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.picturesNote} title={copy.picturesTitle}>
        <ExampleCase api={copy.photoApi} name={copy.photoName} span="half">
          <Avatar entrance="none" name={copy.brokenImageLabel} size="lg">
            <AvatarImage src={copy.brokenImageAddress} />
          </Avatar>
        </ExampleCase>

        <ExampleCase api={copy.lettersApi} name={copy.lettersName} span="half">
          <Avatar entrance="none" size="lg">
            <AvatarFallback>{copy.fallbackLetters}</AvatarFallback>
          </Avatar>
        </ExampleCase>

        <ExampleCase api={copy.badgeApi} name={copy.badgeName} span="half">
          <Avatar entrance="none" name={copy.badgePerson} size="lg">
            <AvatarBadge />
          </Avatar>
        </ExampleCase>

        <ExampleCase api={copy.groupApi} name={copy.groupName} span="half">
          <AvatarGroupExample />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.presenceNote} title={copy.presenceTitle}>
        <ExampleCase
          api={copy.presenceApi}
          name={copy.presenceName}
          span="half"
        >
          <View style={styles.people}>{PRESENT_PEOPLE.map(showPresence)}</View>
        </ExampleCase>

        <ExampleCase
          api={copy.presenceSizesApi}
          name={copy.presenceSizesName}
          span="half"
        >
          <View style={[styles.people, styles.sizes]}>
            {AVATAR_SIZES.map(showPresenceSize)}
          </View>
        </ExampleCase>
      </ExampleGroup>

      <AvatarPlanExamples />
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  sizes: {
    alignItems: 'center',
  },
  people: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
})
