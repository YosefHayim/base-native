import { ScrollView, StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import {
  DesignProvider,
  prepareLooks,
  useLooks,
} from 'touchmade/design-provider'
import { Text } from 'touchmade/text'

import { CommentRow } from './comment-row'
import { NOA } from './person'
import { IncomingCallPhone, ProfilePhone, VideoCallPhone } from './phones'
import { NameAvatar, Portrait } from './portrait'

const TWELVE_NAMES = [
  'Dalia Costa',
  'Kwame Haddad',
  'Zainab Silva',
  'Arthur Rossi',
  'Keiko Tanaka',
  'Harpreet Rossi',
  'Zola Walsh',
  'Avi Nasser',
  'Ruth Brooks',
  'Diego Cohen',
  'Sofia Lind',
  'Ravi Berg',
]

// Any name gets a face, in any script, and so does somebody without one.
const NAMES_FROM_EVERYWHERE = [
  'דניאל כהן',
  'محمد علي',
  '王秀英',
  'Анна Орлова',
  'प्रिया शर्मा',
  '',
]

const FIRST_NAMES = ['Ada', 'Ben', 'Cleo', 'Dan', 'Fay', 'Gil', 'Hana', 'Ivo']
const LAST_NAMES = [
  'Abel',
  'Brandt',
  'Conte',
  'Dahl',
  'Eze',
  'Fuchs',
  'Grau',
  'Hart',
  'Ito',
  'Jansen',
  'Kaur',
  'Lopez',
]

// Nobody was picked here: every name is drawn as it comes.
const CROWD = FIRST_NAMES.flatMap(function joinLastNames(firstName) {
  return LAST_NAMES.map(function joinNames(lastName) {
    return `${firstName} ${lastName}`
  })
})

export function PeoplePage() {
  return (
    <ScrollView>
      <DesignProvider colorMode="light">
        <Sheet isDark={false} />
      </DesignProvider>
      <DesignProvider colorMode="dark">
        <Sheet isDark={true} />
        <Crowd />
      </DesignProvider>
    </ScrollView>
  )
}

function Crowd() {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.sheet} testID="crowd">
      <View style={looks.people}>
        <View style={looks.row}>
          {CROWD.map(function drawPerson(name) {
            return <NameAvatar key={name} name={name} side={88} />
          })}
        </View>
      </View>
    </View>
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
      <View style={looks.people} testID="people">
        <NamedPeople names={TWELVE_NAMES} side={96} />
        <SmallPeople names={TWELVE_NAMES} side={40} />
        <SmallPeople names={TWELVE_NAMES} side={24} />
        <NamedPeople names={NAMES_FROM_EVERYWHERE} side={56} />
        <View style={looks.inset}>
          <CommentRow />
        </View>
      </View>
    </View>
  )
}

interface PeopleProps {
  names: readonly string[]
  side: number
}

function NamedPeople({ names, side }: PeopleProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.row}>
      {names.map(function drawPerson(name) {
        return (
          <View key={name} style={looks.named}>
            <NameAvatar blinks={true} name={name} side={side} />
            <Text style={looks.name}>{name || 'No name'}</Text>
          </View>
        )
      })}
    </View>
  )
}

function SmallPeople({ names, side }: PeopleProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.row, looks.inset]}>
      <Portrait person={NOA} side={side} />
      {names.map(function drawPerson(name) {
        return <NameAvatar key={name} name={name} side={side} />
      })}
    </View>
  )
}

function describeLooks(design: Design) {
  return StyleSheet.create({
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
    // Starts where the first face above it starts.
    inset: {
      paddingStart: 12,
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
}

prepareLooks(describeLooks)
