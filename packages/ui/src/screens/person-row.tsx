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
import { ScreenPicture } from './screen-picture'
import { ScreenRowArrow } from './screen-row'

export interface SettingsPerson {
  name: string
  // Such as an email, so people know which account they are in.
  line?: string
  // A photo of any size, cut round. Without it, the name gets its own drawing.
  picture?: ReactNode
  // How that drawing looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
  // Inside of a FlyingPictureRoom, the picture flies from and to other screens
  // that show one with this id.
  flyingPictureId?: string | undefined
  onPress?: () => void
}

interface PersonRowProps {
  // Without it, nothing is shown.
  person?: SettingsPerson | undefined
  style?: StyleProp<ViewStyle>
}

const PICTURE_SIDE = 56

// The picture and name of who is signed in.
export function PersonRow({ person, style }: PersonRowProps) {
  const styles = useStyles(createStyles)

  if (person == null) {
    return null
  }

  const inside = (
    <>
      <View aria-hidden>
        <FlyingPicture id={person.flyingPictureId} side={PICTURE_SIDE}>
          <ScreenPicture
            name={person.name}
            person={person.person}
            picture={person.picture}
            side={PICTURE_SIDE}
          />
        </FlyingPicture>
      </View>
      <View style={styles.personWords}>
        <Text style={styles.personName}>{person.name}</Text>
        {person.line != null && (
          <Text style={styles.quietWords}>{person.line}</Text>
        )}
      </View>
    </>
  )

  if (person.onPress == null) {
    return <View style={[styles.person, style]}>{inside}</View>
  }

  function pickPersonLook({ pressed }: PressableStateCallbackType) {
    return [styles.person, style, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={person.name}
      accessibilityRole="button"
      style={pickPersonLook}
      onPress={person.onPress}
    >
      {inside}
      <ScreenRowArrow />
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    person: {
      minHeight: 64,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    pressed: {
      opacity: 0.55,
    },
    personWords: {
      flex: 1,
      gap: 2,
    },
    personName: {
      color: design.foreground,
      fontSize: 18,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 24,
    },
    quietWords: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
