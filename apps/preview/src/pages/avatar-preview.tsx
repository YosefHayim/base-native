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
import { PeopleRow } from '@/docs/people-row'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface FamilySampleProps {
  drawing: AvatarDrawingFamily
}

function FamilySample({ drawing }: FamilySampleProps) {
  return (
    <View style={looks.people}>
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

function AvatarGroupSample() {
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

export function AvatarPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.drawingsNote} title={copy.drawingsTitle}>
        <SampleCase api={copy.peopleApi} name={copy.showcaseFaces} span="half">
          <FamilySample drawing="people" />
        </SampleCase>

        <SampleCase
          api={copy.animalsApi}
          name={copy.showcaseAnimals}
          span="half"
        >
          <FamilySample drawing="animals" />
        </SampleCase>

        <SampleCase api={copy.formsApi} name={copy.showcaseForms} span="half">
          <FamilySample drawing="forms" />
        </SampleCase>

        <SampleCase api={copy.worldsApi} name={copy.showcaseWorlds} span="half">
          <FamilySample drawing="worlds" />
        </SampleCase>

        <SampleCase
          api={copy.signalsApi}
          name={copy.showcaseSignals}
          span="half"
        >
          <FamilySample drawing="signals" />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.looksNote} title={copy.looksTitle}>
        <SampleCase api={copy.softApi} name={copy.softName} span="half">
          <PeopleRow people={softPeople} size="lg" />
        </SampleCase>

        <SampleCase api={copy.cutApi} name={copy.cutName} span="half">
          <PeopleRow people={cutPeople} size="lg" />
        </SampleCase>

        <SampleCase api={copy.inkApi} name={copy.inkName} span="half">
          <PeopleRow people={inkPeople} size="lg" />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.picturesNote} title={copy.picturesTitle}>
        <SampleCase api={copy.photoApi} name={copy.photoName} span="half">
          <Avatar entrance="none" name={copy.brokenImageLabel} size="lg">
            <AvatarImage src={copy.brokenImageAddress} />
          </Avatar>
        </SampleCase>

        <SampleCase api={copy.lettersApi} name={copy.lettersName} span="half">
          <Avatar entrance="none" size="lg">
            <AvatarFallback>{copy.fallbackLetters}</AvatarFallback>
          </Avatar>
        </SampleCase>

        <SampleCase api={copy.badgeApi} name={copy.badgeName} span="half">
          <Avatar entrance="none" name={copy.badgePerson} size="lg">
            <AvatarBadge />
          </Avatar>
        </SampleCase>

        <SampleCase api={copy.groupApi} name={copy.groupName} span="half">
          <AvatarGroupSample />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.presenceNote} title={copy.presenceTitle}>
        <SampleCase api={copy.presenceApi} name={copy.presenceName} span="half">
          <View style={looks.people}>{PRESENT_PEOPLE.map(showPresence)}</View>
        </SampleCase>

        <SampleCase
          api={copy.presenceSizesApi}
          name={copy.presenceSizesName}
          span="half"
        >
          <View style={[looks.people, looks.sizes]}>
            {AVATAR_SIZES.map(showPresenceSize)}
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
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
