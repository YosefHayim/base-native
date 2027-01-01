import { StyleSheet, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { Badge } from 'touchmade/badge'
import { Button } from 'touchmade/button'
import { Text } from 'touchmade/text'

import copy from '@/copy/home.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { rowLooks } from './row-looks'

export function TeamPiece() {
  return (
    <ShowcaseSheet id="front-team">
      <Text style={rowLooks.title}>{copy.teamTitle}</Text>

      {copy.team.map(function showPerson(person) {
        return (
          <View key={person.name} style={rowLooks.row}>
            <Avatar entrance="none" name={person.name} />
            <View style={styles.person}>
              <Text style={rowLooks.name}>{person.name}</Text>
              <Text style={rowLooks.line}>{person.role}</Text>
            </View>
            <Badge entrance="none" variant="outline">
              {person.state}
            </Badge>
          </View>
        )
      })}

      <Button entrance="none" label={copy.teamInvite} variant="outline" />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  person: {
    flex: 1,
  },
})
