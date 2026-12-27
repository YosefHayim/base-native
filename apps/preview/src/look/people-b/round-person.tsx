import { StyleSheet, View } from 'react-native'
import type { PeopleLook } from 'touchmade/people-look'
import { type DrawnPerson, PersonDrawing } from 'touchmade/person-drawing'

interface RoundPersonProps {
  name: string
  size: number
  person?: Partial<DrawnPerson>
  people?: PeopleLook
  blinks?: boolean
}

// The kit's Avatar has four fixed sizes. This page shows more of them.
export function RoundPerson({
  name,
  size,
  person,
  people,
  blinks = false,
}: RoundPersonProps) {
  const round = { width: size, height: size, borderRadius: size / 2 }

  return (
    <View aria-label={name} role="img" style={[looks.round, round]}>
      <PersonDrawing
        blinks={blinks}
        name={name}
        people={people}
        person={person}
        size={size}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  round: {
    overflow: 'hidden',
    flexShrink: 0,
  },
})
