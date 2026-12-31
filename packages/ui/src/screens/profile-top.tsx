import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design/design'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { FlyingPicture } from '../media/flying-picture/flying-picture'
import type { AvatarDrawingFamily } from '../people/avatar/avatar'
import type { DrawnPerson } from '../people/people-description'
import { Text } from '../words-and-labels/text/text'
import { type ProfileWords, useProfileWords } from './profile-screen/words'
import { ScreenPicture } from './screen-picture'

export interface ProfilePerson {
  name: string
  userName?: string
  // A few words about the person.
  line?: string
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
}

interface ProfilePictureProps {
  person: ProfilePerson
  // A photo of any size, cut round. Without it, the name gets its own drawing.
  picture?: ReactNode
  // What is drawn without a photo, such as forms for a group.
  drawing?: AvatarDrawingFamily | undefined
  // Makes the picture a button that shows it large.
  onOpenPicture?: (() => void) | undefined
  // Inside of a FlyingPictureRoom, the picture flies from and to other screens
  // that show one with this id.
  flyingPictureId?: string | undefined
  words?: Partial<ProfileWords> | undefined
  style?: StyleProp<ViewStyle>
}

export const PROFILE_PICTURE_SIDE = 80

export function ProfilePicture({
  person,
  picture,
  drawing,
  onOpenPicture,
  flyingPictureId,
  words: passedWords,
  style,
}: ProfilePictureProps) {
  const styles = useStyles(createStyles)
  const words = useProfileWords(passedWords)

  const roundPicture = (
    <FlyingPicture id={flyingPictureId} side={PROFILE_PICTURE_SIDE}>
      <ScreenPicture
        drawing={drawing}
        name={person.name}
        person={person.person}
        picture={picture}
        side={PROFILE_PICTURE_SIDE}
      />
    </FlyingPicture>
  )

  if (onOpenPicture == null) {
    // The title beside it says the name.
    return (
      <View aria-hidden={true} style={[styles.picture, style]}>
        {roundPicture}
      </View>
    )
  }

  return (
    <Pressable
      accessibilityLabel={words.openPicture}
      accessibilityRole="button"
      style={[styles.picture, style]}
      onPress={onOpenPicture}
    >
      {roundPicture}
    </Pressable>
  )
}

interface ProfileTopProps extends ProfilePictureProps {
  // True when the screen draws the picture itself, so only its room stays empty.
  keepsPictureRoom?: boolean
  onEdit?: (() => void) | undefined
}

// The picture, the name and the few words about the person.
export function ProfileTop({
  keepsPictureRoom = false,
  onEdit,
  style,
  ...pictureSettings
}: ProfileTopProps) {
  const styles = useStyles(createStyles)
  const words = useProfileWords(pictureSettings.words)
  const { person } = pictureSettings
  const hasLine = person.line != null && person.line != ''

  return (
    <View style={[styles.top, style]}>
      {keepsPictureRoom && <View style={styles.pictureRoom} />}
      {keepsPictureRoom == false && <ProfilePicture {...pictureSettings} />}

      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.name}>
          {person.name}
        </Text>
        {person.userName != null && (
          <Text style={styles.userName}>{person.userName}</Text>
        )}
        {hasLine && <Text style={styles.line}>{person.line}</Text>}
        {hasLine == false && onEdit != null && (
          <Pressable
            accessibilityLabel={words.addLine}
            accessibilityRole="button"
            style={styles.addLine}
            onPress={onEdit}
          >
            <Text style={styles.addLineWords}>{words.addLine}</Text>
          </Pressable>
        )}
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    top: {
      gap: 16,
    },
    picture: {
      alignSelf: 'flex-start',
    },
    pictureRoom: {
      height: PROFILE_PICTURE_SIDE,
    },
    heading: {
      gap: 4,
    },
    name: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    userName: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    line: {
      maxWidth: 520,
      marginTop: 8,
      color: design.foreground,
      fontSize: 16,
      lineHeight: 24,
    },
    addLine: {
      minHeight: TOUCH_SIDE,
      alignSelf: 'flex-start',
      justifyContent: 'center',
    },
    addLineWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
