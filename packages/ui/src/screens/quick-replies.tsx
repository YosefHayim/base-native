import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

import { ChatInput } from '../chat/chat-input/chat-input'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { SendIcon } from '../icons/single/send-glyph'
import { Entrance } from '../motion/entrance/entrance'
import { Text } from '../words-and-labels/text/text'
import {
  type IncomingCallWords,
  useIncomingCallWords,
} from './incoming-call-screen/words'
import { ScreenButton } from './screen-button'

interface QuickRepliesProps {
  // Who gets the words.
  name: string
  disabled?: boolean
  // What is in the field. Pass both to keep it while the replies are closed.
  ownReply?: string | undefined
  onOwnReplyChange?: ((text: string) => void) | undefined
  words?: Partial<IncomingCallWords> | undefined
  onReply: (text: string) => void
  // Without it, there is no way back to the call.
  onBack?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

// Ready answers to a call, and a field for your own.
export function QuickReplies({
  name,
  disabled = false,
  ownReply,
  onOwnReplyChange,
  words: passedWords,
  onReply,
  onBack,
  style,
}: QuickRepliesProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useIncomingCallWords(passedWords)
  const [keptReply, setKeptReply] = useState('')
  let shownReply = keptReply

  if (ownReply != null) {
    shownReply = ownReply
  }

  function changeOwnReply(text: string) {
    setKeptReply(text)
    onOwnReplyChange?.(text)
  }

  // The field empties itself. The words stay until they really went out.
  function sendOwnReply(text: string) {
    changeOwnReply(text)
    onReply(text)
  }

  function pickReplyLook({ pressed }: PressableStateCallbackType) {
    return [styles.reply, pressed && styles.replyPressed]
  }

  return (
    <Entrance preset="rise" style={[styles.replies, style]}>
      <Text accessibilityRole="header" style={styles.repliesTitle}>
        {words.replyTitle(name)}
      </Text>

      {words.replies.map(function showReply(text) {
        return (
          <Pressable
            accessibilityLabel={text}
            accessibilityRole="button"
            disabled={disabled}
            key={text}
            style={pickReplyLook}
            onPress={function chooseReply() {
              onReply(text)
            }}
          >
            <Text style={styles.replyText}>{text}</Text>
            <SendIcon color={design.mutedForeground} height={18} width={18} />
          </Pressable>
        )
      })}

      <ChatInput
        disabled={disabled}
        entrance="none"
        label={words.ownReply}
        maxLines={3}
        placeholder={words.ownReply}
        words={{ send: words.send }}
        value={shownReply}
        onChangeText={changeOwnReply}
        onSend={sendOwnReply}
      />

      {onBack != null && (
        <ScreenButton
          disabled={disabled}
          label={words.backToCall}
          variant="quiet"
          onPress={onBack}
        />
      )}
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    replies: {
      gap: 8,
    },
    repliesTitle: {
      paddingBottom: 6,
      color: design.foreground,
      fontSize: 17,
      fontWeight: '600',
      lineHeight: 23,
    },
    reply: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    replyPressed: {
      backgroundColor: design.secondaryPressed,
    },
    replyText: {
      flex: 1,
      color: design.secondaryForeground,
      fontSize: 16,
      lineHeight: 22,
    },
  })

  return styles
}

prepareStyles(createStyles)
