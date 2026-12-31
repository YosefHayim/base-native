import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Avatar, AvatarImage, pickAvatarSize } from '../people/avatar/avatar'
import type { DrawnPerson } from '../people/people-description'
import { CallRings } from './call-rings/call-rings'

export interface CallPerson {
  name: string
  photo?: string | undefined
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
  // Your own picture in the circle instead of a photo, such as PersonDrawing.
  portrait?: ReactNode
}

interface CallerFaceProps {
  person: CallPerson
  // Rings go out from the face.
  ringing?: boolean
  style?: StyleProp<ViewStyle>
}

const FACE_SIDE = 128

// The face of who calls.
export function CallerFace({
  person,
  ringing = false,
  style,
}: CallerFaceProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View aria-hidden={true} style={[styles.facePlace, style]}>
      {ringing && <CallRings color={design.foreground} side={FACE_SIDE} />}

      {person.portrait != null && (
        <View style={styles.portrait}>{person.portrait}</View>
      )}

      {person.portrait == null && (
        <View style={styles.face}>
          <Avatar
            entrance="none"
            name={person.name}
            person={person.person}
            size="xl"
          >
            {person.photo != null && <AvatarImage src={person.photo} />}
          </Avatar>
        </View>
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    facePlace: {
      flex: 1,
      minHeight: FACE_SIDE + 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    portrait: {
      width: FACE_SIDE,
      height: FACE_SIDE,
      overflow: 'hidden',
      borderRadius: FACE_SIDE / 2,
    },
    face: {
      transform: [{ scale: FACE_SIDE / pickAvatarSize('xl', design) }],
    },
  })

  return styles
}

prepareStyles(createStyles)
