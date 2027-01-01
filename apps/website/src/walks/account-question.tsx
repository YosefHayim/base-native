import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  Text,
  View,
  type ViewInstance,
} from 'react-native'
import { design } from 'touchmade/design'
import { canUseNativeDriver } from 'touchmade/parts/native-driver'
import { useAnimatedValue } from 'touchmade/parts/use-animated-value'
import { useTimeScale } from 'touchmade/use-reduced-motion'

import { focusScreen } from './screen-focus'

export interface Question {
  title: string
  line: string
  yes: string
  no: string
  onAnswer: (isYes: boolean) => void
}

interface PhoneQuestionProps {
  // Null closes it.
  question: Question | null
}

// Opening takes as long as closing.
export const QUESTION_MILLISECONDS = 220

// The small window in which a phone itself asks, such as for notifications.
export function PhoneQuestion({ question }: PhoneQuestionProps) {
  const timeScale = useTimeScale()
  const questionWindow = useRef<ViewInstance>(null)
  // Keeps the words until the window has faded away.
  const [shownQuestion, setShownQuestion] = useState(question)
  const presence = useAnimatedValue(0)
  const isOpen = question != null

  if (question != null && question != shownQuestion) {
    setShownQuestion(question)
  }

  useEffect(
    function openOrClose() {
      if (isOpen) {
        focusScreen(questionWindow.current)
      }

      const fading = Animated.timing(presence, {
        toValue: Number(isOpen),
        duration: QUESTION_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      fading.start(function forgetWords({ finished }) {
        if (finished && isOpen == false) {
          setShownQuestion(null)
        }
      })
    },
    [isOpen, presence, timeScale],
  )

  if (shownQuestion == null) {
    return null
  }

  const { title, line, yes, no, onAnswer } = shownQuestion

  return (
    <Animated.View
      inert={isOpen == false}
      style={[styles.shade, { opacity: presence }]}
    >
      <Animated.View
        aria-label={title}
        aria-modal={true}
        ref={questionWindow}
        role="alertdialog"
        style={[
          styles.window,
          {
            transform: [
              {
                scale: presence.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1.08, 1],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.words}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.line}>{line}</Text>
        </View>

        <View style={styles.answers}>
          <AnswerButton
            label={no}
            onPress={function sayNo() {
              onAnswer(false)
            }}
          />
          <View style={styles.between} />
          <AnswerButton
            isMain={true}
            label={yes}
            onPress={function sayYes() {
              onAnswer(true)
            }}
          />
        </View>
      </Animated.View>
    </Animated.View>
  )
}

interface AnswerButtonProps {
  label: string
  isMain?: boolean
  onPress: () => void
}

function AnswerButton({ label, isMain = false, onPress }: AnswerButtonProps) {
  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.answer, pressed && styles.pressedAnswer]
  }

  return (
    <Pressable accessibilityRole="button" style={pickLook} onPress={onPress}>
      <Text style={[styles.answerWords, isMain && styles.mainWords]}>
        {label}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  shade: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: design.scrim,
  },
  window: {
    width: 300,
    overflow: 'hidden',
    borderRadius: 26,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: '0px 24px 60px -12px rgba(0, 0, 0, 0.35)',
  },
  words: {
    gap: 8,
    paddingTop: 24,
    paddingBottom: 20,
    paddingHorizontal: 24,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
    lineHeight: 23,
    textAlign: 'center',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  answers: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: design.border,
  },
  between: {
    width: 1,
    backgroundColor: design.border,
  },
  answer: {
    minHeight: 50,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  pressedAnswer: {
    backgroundColor: design.secondary,
  },
  answerWords: {
    color: design.foreground,
    fontSize: 16,
    lineHeight: 22,
  },
  mainWords: {
    fontWeight: '700',
  },
})
