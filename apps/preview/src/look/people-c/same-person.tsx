import { StyleSheet, Text, View } from 'react-native'
import { cutPeople } from 'touchmade/people-cut'
import { inkPeople } from 'touchmade/people-ink'
import type { PeopleLook } from 'touchmade/people-look'
import { softPeople } from 'touchmade/people-soft'

import { chosenPeople, noa, you } from '@/docs/example-people'

import { Face } from './face'

const LOOKS: readonly PeopleLook[] = [softPeople, cutPeople, inkPeople]

const everybody = [
  { name: 'Noa Levi', person: noa },
  { name: 'You', person: you },
  ...chosenPeople,
]

const WORDS_COLOR = '#6b6b70'

// The same description in every look. It must stay the same person.
export function SamePerson() {
  return (
    <View style={looks.rows} testID="same-person">
      <Text style={looks.title}>Same person, three looks</Text>
      {LOOKS.map(function drawLook(look) {
        return (
          <View key={look.name} style={looks.row}>
            <Face name="Noa Levi" people={look} person={noa} size={160} />
            <View style={looks.others}>
              {everybody.map(function drawPerson({ name, person }) {
                return (
                  <Face
                    key={name}
                    name={name}
                    people={look}
                    person={person}
                    size={88}
                  />
                )
              })}
            </View>
          </View>
        )
      })}
    </View>
  )
}

const looks = StyleSheet.create({
  rows: {
    gap: 28,
    maxWidth: '100%',
  },
  title: {
    color: WORDS_COLOR,
    fontSize: 15,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 28,
  },
  others: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flexShrink: 1,
    gap: 12,
    maxWidth: 700,
  },
})
