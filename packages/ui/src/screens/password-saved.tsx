import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { CheckIcon } from '../icons/single/check-glyph'
import {
  type NewPasswordWords,
  useNewPasswordWords,
} from './new-password-screen-words'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'

interface PasswordSavedProps {
  words?: Partial<NewPasswordWords> | undefined
  insets?: ScreenInsets
  // The button after saving. Without it, only the good news shows.
  onDone?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

// "Password changed", with a tick in a circle, in the middle of the page.
export function PasswordSaved({
  words: passedWords,
  insets = NO_INSETS,
  onDone,
  style,
}: PasswordSavedProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const words = useNewPasswordWords(passedWords)

  const savedSign = (
    <View style={styles.savedSign}>
      <CheckIcon
        color={design.primaryForeground}
        height={28}
        strokeWidth={2}
        width={28}
      />
    </View>
  )

  return (
    <ScreenFrame
      footer={
        onDone != null && <ScreenButton label={words.goOn} onPress={onDone} />
      }
      insets={insets}
      line={words.savedLine}
      picture={savedSign}
      placement="middle"
      style={style}
      title={words.savedTitle}
    >
      <Announcement words={`${words.savedTitle}. ${words.savedLine}`} />
    </ScreenFrame>
  )
}

const SIGN_SIDE = 56

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    savedSign: {
      width: SIGN_SIDE,
      height: SIGN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SIGN_SIDE / 2,
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
