import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CloseIcon } from '../icons/single/close-glyph'
import { Entrance } from '../motion/entrance/entrance'
import { Text } from '../words-and-labels/text/text'
import {
  type ConversationMessage,
  readMessageWords,
} from './conversation-lines'
import { readAuthorName } from './conversation-screen/message'
import {
  type ConversationWords,
  useConversationWords,
} from './conversation-screen/words'

interface AnswerBarProps {
  // The message that is being answered. Without one, nothing is shown.
  message: ConversationMessage | null
  // Who the conversation is with.
  personName: string
  words?: Partial<ConversationWords> | undefined
  onClose: () => void
  style?: StyleProp<ViewStyle>
}

// The message you answer, over the field.
export function AnswerBar({
  message,
  personName,
  words: passedWords,
  onClose,
  style,
}: AnswerBarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useConversationWords(passedWords)

  if (message == null) {
    return null
  }

  let title = words.answerToSelf

  if (message.mine != true) {
    const authorName = readAuthorName(message, personName, words)

    title = words.answerTo(authorName)
  }

  return (
    <Entrance preset="rise">
      <View style={[styles.answer, style]}>
        <View style={styles.answerLine} />
        <View style={styles.answerWords}>
          <Text numberOfLines={1} style={styles.answerTitle}>
            {title}
          </Text>
          <Text numberOfLines={1} style={styles.answerText}>
            {readMessageWords(message)}
          </Text>
        </View>
        <Pressable
          accessibilityLabel={words.stopAnswer}
          accessibilityRole="button"
          style={styles.close}
          onPress={onClose}
        >
          <CloseIcon color={design.mutedForeground} width={16} />
        </Pressable>
      </View>
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    answer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingStart: 8,
    },
    answerLine: {
      width: 3,
      alignSelf: 'stretch',
      borderRadius: 2,
      backgroundColor: design.primary,
    },
    answerWords: {
      flex: 1,
      minWidth: 0,
    },
    answerTitle: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 19,
    },
    answerText: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    close: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
  })

  return styles
}

prepareStyles(createStyles)
