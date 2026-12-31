import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { useDesign } from '../design/design-provider'
import {
  Avatar,
  type AvatarDrawingFamily,
  pickAvatarSize,
} from '../people/avatar/avatar'
import type { DrawnPerson } from '../people/people-description'

interface ScreenPictureProps {
  name: string
  drawing?: AvatarDrawingFamily | undefined
  // A photo of any size. What stands over the edge is cut off.
  picture?: ReactNode
  person?: Partial<DrawnPerson> | undefined
  side: number
}

// The round picture of a person. Without a photo, the name gets its own drawing.
export function ScreenPicture({
  name,
  drawing = 'people',
  picture,
  person,
  side,
}: ScreenPictureProps) {
  const design = useDesign()
  const round = { width: side, height: side, borderRadius: side / 2 }

  if (picture != null) {
    return <View style={[styles.place, styles.cut, round]}>{picture}</View>
  }

  const scale = side / pickAvatarSize('xl', design)

  return (
    <View style={[styles.place, round]}>
      <Avatar
        drawing={drawing}
        entrance="none"
        name={name}
        person={person}
        size="xl"
        style={{ transform: [{ scale }] }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  place: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cut: {
    overflow: 'hidden',
  },
})
