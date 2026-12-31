import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text/text'
import { type CallPerson, SpeakingFace } from './call-screen/parts'
import { type CallWords, useCallWords } from './call-screen/words'

interface CallPictureProps {
  person: CallPerson
  calling?: boolean
  // How loud their voice is right now, from 0 to 1.
  level?: number
  // Says under the face that their video is off.
  videoOff?: boolean
  // Their video fills the screen, so no face is shown.
  hidden?: boolean
  flyingPictureId?: string | undefined
  words?: Partial<CallWords> | undefined
  style?: StyleProp<ViewStyle>
}

// The face of who you talk with, in the middle of the call.
export function CallPicture({
  person,
  calling = false,
  level = 0,
  videoOff = false,
  hidden = false,
  flyingPictureId,
  words: passedWords,
  style,
}: CallPictureProps) {
  const styles = useStyles(createStyles)
  const words = useCallWords(passedWords)

  // Stays in place while empty, so the buttons keep to the bottom.
  return (
    <View style={[styles.middle, style]}>
      {hidden == false && (
        <SpeakingFace
          flyingPictureId={flyingPictureId}
          isCalling={calling}
          level={level}
          person={person}
        />
      )}
      {hidden == false && videoOff && (
        <Text style={styles.line}>{words.theirVideoOff(person.name)}</Text>
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    middle: {
      flex: 1,
      minHeight: 0,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 20,
      paddingHorizontal: 24,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 22,
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
