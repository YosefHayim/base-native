import { ScrollView, StyleSheet, View } from 'react-native'
import { createDesign, type Design } from 'touchmade/design'
import {
  DesignProvider,
  prepareLooks,
  useLooks,
} from 'touchmade/design-provider'
import { cutPeople } from 'touchmade/people-cut'
import { Text } from 'touchmade/text'

import { chosenPeople } from '@/docs/example-people'

import { Callers } from './callers'
import { CommentRow } from './comment-row'
import { EveryChoice } from './every-choice'
import { IncomingCallPhone, ProfilePhone, VideoCallPhone } from './phones'
import { RoundPerson } from './round-person'
import { SamePerson } from './same-person'

const cutDesign = createDesign({ people: cutPeople })

// Only their names are known. Any script gives a face, and so does no name.
const NAMES_FROM_EVERYWHERE = [
  'דניאל כהן',
  'محمد علي',
  '王秀英',
  'Анна Орлова',
  'प्रिया शर्मा',
  '',
]

// Direction B: a few flat tones with sharp edges, lit from the upper left. The
// people come from the kit.
export function PeoplePage() {
  return (
    <ScrollView>
      <DesignProvider colorMode="light" design={cutDesign}>
        <Sheet isDark={false} />
      </DesignProvider>
      <DesignProvider colorMode="dark" design={cutDesign}>
        <Sheet isDark={true} />
      </DesignProvider>
    </ScrollView>
  )
}

interface SheetProps {
  isDark: boolean
}

function Sheet({ isDark }: SheetProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.sheet} testID="sheet">
      <View style={looks.phones}>
        <VideoCallPhone />
        <IncomingCallPhone isDark={isDark} />
        <ProfilePhone isDark={isDark} />
      </View>
      <SamePerson />
      <View style={looks.people} testID="people">
        <View style={looks.row}>
          {chosenPeople.map(function drawPerson({ name, person }) {
            return (
              <View key={name} style={looks.named}>
                <RoundPerson
                  blinks={true}
                  name={name}
                  person={person}
                  size={96}
                />
                <Text style={looks.name}>{name}</Text>
              </View>
            )
          })}
        </View>
        <SmallPeople size={40} />
        <SmallPeople size={24} />
        <View style={looks.row}>
          {NAMES_FROM_EVERYWHERE.map(function drawPerson(name) {
            return (
              <View key={name} style={looks.named}>
                <RoundPerson name={name} size={56} />
                <Text style={looks.name}>{name || 'No name'}</Text>
              </View>
            )
          })}
        </View>
        <CommentRow />
      </View>
      <Callers />
      {isDark == false && <EveryChoice />}
    </View>
  )
}

interface SmallPeopleProps {
  size: number
}

function SmallPeople({ size }: SmallPeopleProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.row}>
      {chosenPeople.map(function drawPerson({ name, person }) {
        return (
          <RoundPerson key={name} name={name} person={person} size={size} />
        )
      })}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    sheet: {
      alignItems: 'center',
      gap: 56,
      paddingHorizontal: 24,
      paddingVertical: 56,
      backgroundColor: design.background,
    },
    phones: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 56,
    },
    people: {
      gap: 28,
      width: '100%',
      maxWidth: 860,
      padding: 16,
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
    },
    named: {
      alignItems: 'center',
      gap: 8,
      width: 120,
      marginBottom: 12,
    },
    name: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return looks
}

prepareLooks(describeLooks)
