import { StyleSheet, View } from 'react-native'
import { Avatar, type PeopleLook } from 'touchmade/avatar'

import { chosenPeople } from './example-people'

interface PeopleRowProps {
  people: PeopleLook
  size: 'md' | 'lg'
}

const PEOPLE_IN_ROW = 5

// The same five people in every look, so only the drawing differs.
export function PeopleRow({ people, size }: PeopleRowProps) {
  return (
    <View style={styles.row}>
      {chosenPeople.slice(0, PEOPLE_IN_ROW).map(function showPerson(example) {
        return (
          <Avatar
            entrance="none"
            key={example.name}
            name={example.name}
            people={people}
            person={example.person}
            size={size}
          />
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
})
