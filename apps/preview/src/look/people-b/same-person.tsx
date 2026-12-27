import { StyleSheet, View } from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import { cutPeople } from 'touchmade/people-cut'
import { inkPeople } from 'touchmade/people-ink'
import type { PeopleLook } from 'touchmade/people-look'
import { softPeople } from 'touchmade/people-soft'
import { Text } from 'touchmade/text'

import { chosenPeople, noa } from '@/docs/example-people'

import { RoundPerson } from './round-person'

const THREE_LOOKS: readonly PeopleLook[] = [softPeople, cutPeople, inkPeople]

const COMPARED_NAMES = ['Harpreet Sohal', 'Yael Shapiro', 'Uri Shalev']

const compared = [
  { name: 'Noa Levi', person: noa },
  ...chosenPeople.filter(function isCompared({ name }) {
    return COMPARED_NAMES.includes(name)
  }),
]

// The same words in every look have to give the same person.
export function SamePerson() {
  const design = useDesign()

  return (
    <View style={looks.people} testID="same-person">
      {compared.map(function drawInEveryLook({ name, person }) {
        return (
          <View key={name} style={looks.looks}>
            {THREE_LOOKS.map(function drawInLook(look) {
              return (
                <View key={look.name} style={looks.named}>
                  <RoundPerson
                    name={name}
                    people={look}
                    person={person}
                    size={104}
                  />
                  <Text style={{ color: design.mutedForeground }}>
                    {look.name}
                  </Text>
                </View>
              )
            })}
          </View>
        )
      })}
    </View>
  )
}

const looks = StyleSheet.create({
  people: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 56,
    rowGap: 28,
    maxWidth: 860,
  },
  looks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  named: {
    alignItems: 'center',
    gap: 6,
  },
})
