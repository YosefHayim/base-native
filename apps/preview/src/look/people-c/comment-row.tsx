import { StyleSheet, Text, View } from 'react-native'
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  pickAvatarSize,
} from 'touchmade/avatar'
import { useDesign } from 'touchmade/design-provider'

import { noa, type Person, pickPerson } from './people'
import { Portrait } from './portrait'

interface FaceProps {
  name: string
  person: Person
  size: 'sm' | 'md' | 'lg'
}

const NOA = 'Noa Levi'
const MORE_ANSWERERS = '+8'
const ANSWERERS = ['Avi Singh', 'Hana Sato', 'Jack Doyle', 'Salma Haddad']

// One comment and its answer, with the faces of everybody who joined in.
export function CommentRow() {
  const design = useDesign()
  const words = { color: design.foreground }
  const quietWords = { color: design.mutedForeground }

  return (
    <View style={looks.thread}>
      <View style={looks.comment}>
        <Face name="Ruth Adler" person={pickPerson('Ruth Adler')} size="lg" />
        <View style={looks.words}>
          <Text style={[looks.name, words]}>
            Ruth Adler <Text style={[looks.time, quietWords]}>2 h</Text>
          </Text>
          <Text style={[looks.line, words]}>
            The blue bowl came out of the kiln like the sea in March.
          </Text>
        </View>
      </View>

      <View style={looks.comment}>
        <Face name={NOA} person={noa} size="lg" />
        <View style={looks.words}>
          <Text style={[looks.name, words]}>
            {NOA} <Text style={[looks.time, quietWords]}>1 h</Text>
          </Text>
          <Text style={[looks.line, words]}>It is yours if you want it.</Text>
        </View>
      </View>

      <View style={looks.joined}>
        <AvatarGroup>
          {ANSWERERS.map(function drawAnswerer(name) {
            return (
              <Face
                key={name}
                name={name}
                person={pickPerson(name)}
                size="md"
              />
            )
          })}
          <AvatarGroupCount>{MORE_ANSWERERS}</AvatarGroupCount>
        </AvatarGroup>
        <Text style={[looks.time, quietWords]}>12 answers</Text>
      </View>
    </View>
  )
}

function Face({ name, person, size }: FaceProps) {
  const design = useDesign()

  return (
    <Avatar blinks={false} entrance="none" name={name} size={size}>
      <AvatarFallback>
        <Portrait person={person} side={pickAvatarSize(size, design)} />
      </AvatarFallback>
    </Avatar>
  )
}

const looks = StyleSheet.create({
  thread: {
    gap: 18,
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
