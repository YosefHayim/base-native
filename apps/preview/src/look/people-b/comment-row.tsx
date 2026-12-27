import { StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'
import { Text } from 'touchmade/text'

import { chosenPeople } from '@/docs/example-people'

import { RoundPerson } from './round-person'

const [author, ...others] = chosenPeople
const readers = others.slice(0, 4)

// A comment, and the people who answered it lying over each other.
export function CommentRow() {
  const looks = useLooks(describeLooks)

  if (author == null) {
    return null
  }

  return (
    <View style={looks.card}>
      <RoundPerson name={author.name} person={author.person} size={40} />
      <View style={looks.words}>
        <View style={looks.heading}>
          <Text style={looks.author}>{author.name}</Text>
          <Text style={looks.quiet}>2 h</Text>
        </View>
        <Text style={looks.comment}>
          The glaze on the tall one came out perfect. Which cone was it?
        </Text>
        <View style={looks.answers}>
          <View style={looks.group}>
            {readers.map(function drawReader({ name, person }) {
              return (
                <View key={name} style={looks.ring}>
                  <RoundPerson name={name} person={person} size={28} />
                </View>
              )
            })}
          </View>
          <Text style={looks.quiet}>6 replies</Text>
        </View>
      </View>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    card: {
      flexDirection: 'row',
      gap: 12,
      width: '100%',
      maxWidth: 440,
      padding: 16,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    words: {
      flex: 1,
      gap: 4,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    author: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 20,
    },
    comment: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 21,
    },
    answers: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 8,
    },
    group: {
      flexDirection: 'row',
      paddingStart: 8,
    },
    ring: {
      marginStart: -8,
      padding: 2,
      borderRadius: 16,
      backgroundColor: design.background,
    },
  })

  return looks
}

prepareLooks(describeLooks)
