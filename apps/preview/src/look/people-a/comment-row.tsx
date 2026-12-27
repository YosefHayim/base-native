import { StyleSheet, Text, View } from 'react-native'

import { chosenPeople, noa } from '@/docs/example-people'

import type { Ground } from './avatar-wall'
import { PersonAvatar } from './person-avatar'

const answeringPeople = chosenPeople.slice(0, 4)

interface CommentRowProps {
  ground: Ground
}

export function CommentRow({ ground }: CommentRowProps) {
  const card = { backgroundColor: ground.page, borderColor: ground.line }

  return (
    <View style={[looks.card, card]}>
      <PersonAvatar name="Noa Levi" person={noa} size={40} />
      <View style={looks.words}>
        <View style={looks.heading}>
          <Text style={[looks.author, { color: ground.ink }]}>Noa Levi</Text>
          <Text style={[looks.time, { color: ground.quiet }]}>09:41</Text>
        </View>
        <Text style={[looks.comment, { color: ground.ink }]}>
          The kiln is free on Saturday. Who brings the blue glaze?
        </Text>

        <View style={looks.answers}>
          <View style={looks.group}>
            {answeringPeople.map(function drawFace({ name, person }, place) {
              return (
                <View
                  key={name}
                  style={[
                    looks.edge,
                    { backgroundColor: ground.page },
                    place > 0 && looks.overlap,
                  ]}
                >
                  <PersonAvatar name={name} person={person} size={28} />
                </View>
              )
            })}
          </View>
          <Text style={[looks.time, { color: ground.quiet }]}>4 answers</Text>
        </View>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexBasis: 340,
    flexDirection: 'row',
    gap: 14,
    padding: 24,
    borderRadius: 28,
    borderWidth: 1,
  },
  words: {
    flex: 1,
    gap: 6,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  author: {
    fontSize: 15,
    fontWeight: '600',
  },
  time: {
    fontSize: 13,
  },
  comment: {
    fontSize: 15,
    lineHeight: 22,
  },
  answers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  group: {
    flexDirection: 'row',
  },
  edge: {
    padding: 2,
    borderRadius: 16,
  },
  overlap: {
    marginStart: -10,
  },
})
