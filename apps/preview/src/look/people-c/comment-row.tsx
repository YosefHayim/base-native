import { StyleSheet, Text, View } from 'react-native'
import { Avatar, AvatarGroup, AvatarGroupCount } from 'touchmade/avatar'
import { useDesign } from 'touchmade/design-provider'
import type { DrawnPerson } from 'touchmade/person-drawing'

import { chosenPeople, noa } from '@/docs/example-people'

import { Face } from './face'

const NOA = 'Noa Levi'
const GUEST = 'Grace Kim'
const MORE_ANSWERERS = '+8'
const answerers = chosenPeople.slice(1, 5)

const guest = chosenPeople.find(function isGuest({ name }) {
  return name == GUEST
})

// One comment and its answer, with the faces of everybody who joined in.
export function CommentRow() {
  const design = useDesign()

  return (
    <View style={looks.thread} testID="comments">
      <Comment
        line="The blue bowl came out of the kiln like the sea in March."
        name={GUEST}
        person={guest?.person}
        time="2 h"
      />
      <Comment
        line="It is yours if you want it."
        name={NOA}
        person={noa}
        time="1 h"
      />

      <View style={looks.joined}>
        <AvatarGroup>
          {answerers.map(function drawAnswerer({ name, person }) {
            return (
              <Avatar
                blinks={false}
                entrance="none"
                key={name}
                name={name}
                person={person}
                size="md"
              />
            )
          })}
          <AvatarGroupCount>{MORE_ANSWERERS}</AvatarGroupCount>
        </AvatarGroup>
        <Text style={[looks.time, { color: design.mutedForeground }]}>
          12 answers
        </Text>
      </View>
    </View>
  )
}

interface CommentProps {
  name: string
  person: Partial<DrawnPerson> | undefined
  time: string
  line: string
}

function Comment({ name, person = {}, time, line }: CommentProps) {
  const design = useDesign()
  const words = { color: design.foreground }

  return (
    <View style={looks.comment}>
      <Face name={name} person={person} size={40} />
      <View style={looks.words}>
        <Text style={[looks.name, words]}>
          {name}{' '}
          <Text style={[looks.time, { color: design.mutedForeground }]}>
            {time}
          </Text>
        </Text>
        <Text style={[looks.line, words]}>{line}</Text>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  thread: {
    gap: 18,
    width: 360,
    maxWidth: '100%',
  },
  comment: {
    flexDirection: 'row',
    gap: 12,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  time: {
    fontSize: 13,
    fontWeight: '400',
  },
  line: {
    fontSize: 15,
    lineHeight: 21,
  },
  joined: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
})
