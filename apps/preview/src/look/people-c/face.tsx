import { StyleSheet, View } from 'react-native'
import type { PeopleLook } from 'touchmade/people-look'
import { type DrawnPerson, PersonDrawing } from 'touchmade/person-drawing'

interface FaceProps {
  name: string
  person?: Partial<DrawnPerson>
  size: number
  people?: PeopleLook
}

// One face in a circle, at any size.
export function Face({ name, person, size, people }: FaceProps) {
  const circle = { width: size, height: size, borderRadius: size / 2 }

  return (
    <View aria-label={name} role="img" style={[looks.face, circle]}>
      <PersonDrawing
        blinks={true}
        name={name}
        people={people}
        person={person}
        size={size}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  face: {
    overflow: 'hidden',
  },
})
