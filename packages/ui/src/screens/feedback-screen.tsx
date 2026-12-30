import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { MoodSlider } from '../sliders/mood-slider'
import { Text } from '../words-and-labels/text'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenTextArea } from './screen-text-area'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    feedbackScreen: FeedbackWords
  }
}

export interface FeedbackWords extends Pick<SharedWords, 'close' | 'done'> {
  title: string
  line: string
  mood: string
  // From the worst to the best.
  moods: readonly string[]
  // The question follows the face.
  askUnhappy: string
  askSoSo: string
  askHappy: string
  messageExample: string
  sendToTeam: string
  reviewInStore: string
  answerMissing: string
  // Takes how many letters fit in.
  messageTooLong: (maxLength: number) => string
  failed: string
  sentTitle: string
  sentLine: string
}

// Open this screen when people ask for it, in settings or help. To ask for a
// rating, use the store's own prompt (expo-store-review): Apple allows no other.
interface FeedbackScreenProps {
  // The mood goes from 0, awful, to 100, great. It is null when nobody moved the
  // face, and the message is empty when nobody wrote.
  onSend: (feedback: {
    mood: number | null
    message: string
  }) => ScreenAnswer | Promise<ScreenAnswer>
  // What is known already, such as words from the search in help.
  defaultMessage?: string
  // The most letters a message can have.
  maxLength?: number
  // Open your page in the store. It looks the same for every mood.
  onReviewInStore?: (() => void) | undefined
  onDone?: (() => void) | undefined
  onClose?: (() => void) | undefined
  insets?: ScreenInsets
  words?: Partial<FeedbackWords>
  style?: StyleProp<ViewStyle>
}

const englishWords = {
  title: 'How is it going?',
  line: 'Your answer goes straight to the people who make this app.',
  mood: 'How it is going',
  moods: ['Awful', 'Not good', 'Okay', 'Good', 'Great'],
  askUnhappy: 'What went wrong?',
  askSoSo: 'What would make it better?',
  askHappy: 'What do you like most?',
  messageExample: 'A few words are enough',
  sendToTeam: 'Send to the team',
  reviewInStore: 'Write a review in the store',
  answerMissing: 'Move the face or write a few words',
  messageTooLong: function writeTooLong(maxLength: number) {
    return `Make it shorter, up to ${maxLength} letters`
  },
  failed: 'It wasn’t sent. Check your connection and try again.',
  sentTitle: 'Thank you, we got it',
  sentLine: 'Someone on our team reads every message.',
}

export function FeedbackScreen({
  onSend,
  defaultMessage = '',
  maxLength = 1000,
  onReviewInStore,
  onDone,
  onClose,
  insets = NO_INSETS,
  words: passedWords,
  style,
}: FeedbackScreenProps) {
  const words = useWords('feedbackScreen', englishWords, passedWords)
  const styles = useStyles(createStyles)

  const [mood, setMood] = useState<number | null>(null)
  const [message, setMessage] = useState(defaultMessage)
  const [isSent, setIsSent] = useState(false)

  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )

  const shownMood = mood ?? MIDDLE_MOOD

  let question = words.askSoSo

  if (shownMood >= HAPPY_FROM) {
    question = words.askHappy
  } else if (shownMood < UNHAPPY_UNDER) {
    question = words.askUnhappy
  }

  let messageProblem: string | null = null
  let screenProblem: string | null = null

  if (problem?.field == 'message') {
    messageProblem = problem.message
  } else if (problem != null) {
    screenProblem = problem.message
  }

  function moveFace(nextMood: number) {
    setMood(nextMood)
    clearProblem()
  }

  function typeMessage(nextMessage: string) {
    setMessage(nextMessage)
    clearProblem()
  }

  function sendFeedback() {
    const typedMessage = message.trim()

    if (mood == null && typedMessage == '') {
      setProblem({ message: words.answerMissing })
      return
    }

    // Counts an emoji as one letter, as the field does.
    if ([...message].length > maxLength) {
      setProblem({
        field: 'message',
        message: words.messageTooLong(maxLength),
      })
      return
    }

    send(async function askApp() {
      const foundProblem = await onSend({ mood, message: typedMessage })

      if (foundProblem == null) {
        setIsSent(true)
      }

      return foundProblem
    })
  }

  if (isSent) {
    return (
      <ScreenFrame
        footer={
          onDone != null && <ScreenButton label={words.done} onPress={onDone} />
        }
        insets={insets}
        line={words.sentLine}
        placement="middle"
        style={style}
        title={words.sentTitle}
      >
        <Announcement words={`${words.sentTitle}. ${words.sentLine}`} />
      </ScreenFrame>
    )
  }

  function pickReviewLook({ pressed }: PressableStateCallbackType) {
    return [styles.review, pressed && styles.pressed]
  }

  return (
    <ScreenFrame
      words={{ back: words.close }}
      backSign="close"
      footer={
        <>
          <View accessibilityLiveRegion="polite">
            {screenProblem != null && (
              <Text style={styles.problem}>{screenProblem}</Text>
            )}
          </View>

          <ScreenButton
            isWaiting={isSending}
            label={words.sendToTeam}
            onPress={sendFeedback}
          />
        </>
      }
      insets={insets}
      line={words.line}
      style={style}
      title={words.title}
      onBack={onClose}
    >
      <MoodSlider
        label={words.mood}
        size="lg"
        value={shownMood}
        words={words.moods}
        onValueChange={moveFace}
      />

      <ScreenTextArea
        label={question}
        maxLength={maxLength}
        placeholder={words.messageExample}
        problem={messageProblem}
        text={message}
        writeCount={writeCount}
        onChangeText={typeMessage}
      />

      {onReviewInStore != null && (
        <Pressable
          accessibilityLabel={words.reviewInStore}
          accessibilityRole="link"
          style={pickReviewLook}
          onPress={onReviewInStore}
        >
          <Text style={styles.reviewWords}>{words.reviewInStore}</Text>
        </Pressable>
      )}
    </ScreenFrame>
  )
}

const MIDDLE_MOOD = 50
const HAPPY_FROM = 62
const UNHAPPY_UNDER = 38
const COUNTS_FROM = 100

// Nobody has to think about letters until they nearly run out.
function writeCount(lettersLeft: number) {
  if (lettersLeft > COUNTS_FROM) {
    return ''
  }

  return String(lettersLeft)
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    problem: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
    },
    // Rests at the bottom of a tall screen, and scrolls with the rest on a short one.
    review: {
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 'auto',
    },
    reviewWords: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
    pressed: {
      opacity: 0.6,
    },
  })

  return styles
}

prepareStyles(createStyles)
