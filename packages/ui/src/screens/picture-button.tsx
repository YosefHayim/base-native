import type { ReactNode } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { FlyingPicture } from '../media/flying-picture/flying-picture'
import type { DrawnPerson } from '../people/people-description'
import { Text } from '../words-and-labels/text/text'
import {
  type EditProfileWords,
  useEditProfileWords,
} from './edit-profile-screen/words'
import { ScreenPicture } from './screen-picture'

interface PictureButtonProps {
  // Decides the drawing when there is no photo.
  name: string
  // A photo of any size, cut round. Without it, the name gets its own drawing.
  picture?: ReactNode
  // How that drawing looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
  // Inside of a FlyingPictureRoom, the picture flies from and to other screens
  // that show one with this id.
  flyingPictureId?: string | undefined
  words?: Partial<EditProfileWords> | undefined
  // Without it, only the picture is shown.
  onPress?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

const PICTURE_SIDE = 80

// The round picture and "Change photo" beside it.
export function PictureButton({
  name,
  picture,
  person,
  flyingPictureId,
  words: passedWords,
  onPress,
  style,
}: PictureButtonProps) {
  const styles = useStyles(createStyles)
  const words = useEditProfileWords(passedWords)

  const roundPicture = (
    <FlyingPicture id={flyingPictureId} side={PICTURE_SIDE}>
      <ScreenPicture
        name={name}
        person={person}
        picture={picture}
        side={PICTURE_SIDE}
      />
    </FlyingPicture>
  )

  if (onPress == null) {
    // The field for the name says it.
    return (
      <View aria-hidden={true} style={style}>
        {roundPicture}
      </View>
    )
  }

  function pickPictureLook({ pressed }: PressableStateCallbackType) {
    return [styles.picture, style, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={words.choosePicture}
      accessibilityRole="button"
      style={pickPictureLook}
      onPress={onPress}
    >
      {roundPicture}
      <Text style={styles.pictureWords}>{words.choosePicture}</Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    picture: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    pictureWords: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
    },
    pressed: {
      opacity: 0.55,
    },
  })

  return styles
}

prepareStyles(createStyles)
