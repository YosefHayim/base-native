import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/touchmade'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Icon, type IconName } from '../icons/icon/icon'
import { EditIcon } from '../icons/single/edit-glyph'
import { type InboxWords, useInboxWords } from './inbox-screen/words'

interface InboxBarProps {
  // Without it, there is no way back.
  onBack?: (() => void) | undefined
  // Without it, there is no button for a new message.
  onCompose?: (() => void) | undefined
  words?: Partial<InboxWords> | undefined
  style?: StyleProp<ViewStyle>
}

// The way back and the button for a new message.
export function InboxBar({
  onBack,
  onCompose,
  words: passedWords,
  style,
}: InboxBarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useInboxWords(passedWords)
  const isRightToLeft = useRightToLeft()
  let backArrow: IconName = 'chevron-left'

  if (isRightToLeft) {
    backArrow = 'chevron-right'
  }

  return (
    <View style={[styles.bar, style]}>
      {onBack != null && (
        <Pressable
          accessibilityLabel={words.back}
          accessibilityRole="button"
          style={styles.barButton}
          onPress={onBack}
        >
          <Icon
            color={design.foreground}
            height={24}
            name={backArrow}
            width={24}
          />
        </Pressable>
      )}
      {onCompose != null && (
        <Pressable
          accessibilityLabel={words.compose}
          accessibilityRole="button"
          style={[styles.barButton, styles.compose]}
          onPress={onCompose}
        >
          <EditIcon color={design.foreground} height={24} width={24} />
        </Pressable>
      )}
    </View>
  )
}

function createStyles() {
  const styles = StyleSheet.create({
    bar: {
      height: 52,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    barButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    compose: {
      marginStart: 'auto',
    },
  })

  return styles
}

prepareStyles(createStyles)
