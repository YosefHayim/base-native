import { StyleSheet, View } from 'react-native'
import { softPeople } from 'touchmade/people-soft'
import { type DrawnPerson, PersonDrawing } from 'touchmade/person-drawing'

interface PersonAvatarProps {
  name: string
  size: number
  person?: Partial<DrawnPerson>
}

const RING_COLOR = 'rgba(20, 16, 12, 0.07)'

// The kit's Avatar has four fixed sizes. This page shows more of them.
export function PersonAvatar({ name, size, person }: PersonAvatarProps) {
  const round = { width: size, height: size, borderRadius: size / 2 }

  return (
    <View aria-label={name} role="img" style={[looks.avatar, round]}>
      <PersonDrawing
        blinks={true}
        name={name}
        people={softPeople}
        person={person}
        size={size}
      />
      <View style={[looks.ring, round]} />
    </View>
  )
}

const looks = StyleSheet.create({
  avatar: {
    overflow: 'hidden',
  },
  ring: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1,
    borderColor: RING_COLOR,
  },
})
