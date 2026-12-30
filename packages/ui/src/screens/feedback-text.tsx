import { type StyleProp, View, type ViewStyle } from 'react-native'

import { type FeedbackWords, useFeedbackWords } from './feedback-screen-words'
import { ScreenTextArea } from './screen-text-area'

interface FeedbackTextProps {
  // From 0, awful, to 100, great. The question above the field follows it.
  mood?: number
  message: string
  onChangeText: (message: string) => void
  problem?: string | null
  // The most letters a message can have.
  maxLength?: number
  words?: Partial<FeedbackWords> | undefined
  style?: StyleProp<ViewStyle>
}

const HAPPY_FROM = 62
const UNHAPPY_UNDER = 38
// Nobody has to think about letters until they nearly run out.
const COUNTS_FROM = 100

export function FeedbackText({
  mood = 50,
  message,
  onChangeText,
  problem = null,
  maxLength = 1000,
  words: passedWords,
  style,
}: FeedbackTextProps) {
  const words = useFeedbackWords(passedWords)

  let question = words.askSoSo

  if (mood >= HAPPY_FROM) {
    question = words.askHappy
  } else if (mood < UNHAPPY_UNDER) {
    question = words.askUnhappy
  }

  function writeCount(lettersLeft: number) {
    if (lettersLeft > COUNTS_FROM) {
      return ''
    }

    return String(lettersLeft)
  }

  return (
    <View style={style}>
      <ScreenTextArea
        label={question}
        maxLength={maxLength}
        placeholder={words.messageExample}
        problem={problem}
        text={message}
        writeCount={writeCount}
        onChangeText={onChangeText}
      />
    </View>
  )
}
