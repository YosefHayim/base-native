// How an inline CTA works. How it looks is in inline-cta.tsx.
import {
  type ComponentRef,
  type ComponentType,
  type ReactElement,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useVibration } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { keepFocusInNewSheet } from '../device/cross-fade-focus'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { glideEase } from '../hooks/use-glide'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import type { IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { AnimatedText } from '../words-and-labels/text'
import {
  type AnswerPlace,
  type FoldHeights,
  readAnswerStart,
  readFoldedHeights,
  useFold,
} from './inline-cta-fold'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    inlineCta: InlineCtaWords
  }
}

interface InlineCtaWords extends Pick<SharedWords, 'tryAgain' | 'undo'> {
  failed: string
  notNow: string
}

const englishWords = {
  failed: "That didn't work",
  notNow: 'Not now',
}

export interface InlineCtaProps {
  title: string
  description?: string
  icon?: IconName
  // Between the words and the button, such as a field for an address.
  children?: ReactNode
  actionLabel: string
  // With a promise the button waits for it. If it fails, the prompt says so.
  onAction?: () => void | Promise<void>
  // The one line that is left after the press.
  doneLabel: string
  // With this the line has a way back.
  onUndo?: () => void
  // With this people can put the prompt away.
  onClose?: () => void
  done?: boolean
  defaultDone?: boolean
  disabled?: boolean
  words?: SomeWords<InlineCtaWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface InlineCtaQuestionProps {
  title: string
  description: string | undefined
  icon: IconName | undefined
  children: ReactNode
  actionLabel: string
  closeLabel: string | null
  failedLabel: string | null
  isSending: boolean
  isDisabled: boolean
  // While the seal moves, it stands in for the button.
  hasSealInstead: boolean
  onAction: () => void
  onClose: () => void
  // For the View around the button, so the seal knows where to start.
  onAnswerLayout: (event: LayoutChangeEvent) => void
}

export interface InlineCtaReceiptProps {
  doneLabel: string
  undoLabel: string | null
  hasSealInstead: boolean
  onUndo: () => void
}

// The sizes and colours of the button on its way to the sign of the receipt.
interface SealLook {
  buttonHeight: number
  buttonRadius: number
  signSize: number
  // From the start edge of the receipt to its sign.
  signInset: number
  sealStyle: StyleProp<ViewStyle>
  sealLabelStyle: StyleProp<TextStyle>
  sealCheck: ReactElement
}

interface InlineCtaBoxProps extends InlineCtaProps {
  Question: ComponentType<InlineCtaQuestionProps>
  Receipt: ComponentType<InlineCtaReceiptProps>
  seal: SealLook
  placeStyle: StyleProp<ViewStyle>
  cardStyle: StyleProp<ViewStyle>
  windowStyle: StyleProp<ViewStyle>
}

interface SealProps extends SealLook {
  label: string
  progress: Animated.Value
  answer: AnswerPlace
  promptWidth: number
  heights: FoldHeights
}

interface PromptHeight {
  presence: Animated.Value
  fullHeight: number
}

const ASKING = 0
const ANSWERED = 1
const LABEL_GONE_AT = 0.35
const QUESTION_GONE_AT = 0.7
// Not before the button is so small that it stands beside the words.
const RECEIPT_COMES_AT = 0.85
const CHECK_COMES_AT = 0.6
const LEAVE_MILLISECONDS = 280

export function InlineCtaBox({
  title,
  description,
  icon,
  children,
  actionLabel,
  onAction,
  doneLabel,
  onUndo,
  onClose,
  done,
  defaultDone = false,
  disabled = false,
  words: passedWords,
  style,
  entrance,
  Question,
  Receipt,
  seal,
  placeStyle,
  cardStyle,
  windowStyle,
}: InlineCtaBoxProps) {
  const words = useWords('inlineCta', englishWords, passedWords)
  const vibrate = useVibration()
  const folds = useRef<ComponentRef<typeof View>>(null)
  const [isDone, setIsDone] = useOwnValue(done, defaultDone)
  const [isSending, setIsSending] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)
  const [promptWidth, setPromptWidth] = useState(0)
  const [answer, setAnswer] = useState<AnswerPlace | null>(null)
  const [heights, setHeights] = useState<FoldHeights>({
    question: null,
    receipt: null,
  })

  const { progress, isMoving } = useFold({ isDone, heights })
  const { promptHeight, isLeaving, hasLeft, leave } = useLeaving(onClose)
  const { questionHeight, receiptHeight } = readFoldedHeights(heights)

  const windowHeight = progress.interpolate({
    inputRange: [ASKING, ANSWERED],
    outputRange: [questionHeight, receiptHeight],
  })

  const arrivingFold = pickArrivingFold(isMoving, isDone)

  useLayoutEffect(
    function moveFocusAlong() {
      if (arrivingFold != null) {
        keepFocusInNewSheet(folds.current)
      }
    },
    [arrivingFold],
  )

  function finish() {
    setIsSending(false)
    setIsDone(true)
    vibrate('success')
  }

  function admitFailure() {
    setIsSending(false)
    setHasFailed(true)
    vibrate('warning')
  }

  function handleAction() {
    if (isSending) {
      return
    }

    setHasFailed(false)

    const sending = onAction?.()

    if (sending == null) {
      finish()
      return
    }

    setIsSending(true)
    sending.then(finish, admitFailure)
  }

  function handleUndo() {
    setIsDone(false)
    onUndo?.()
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setPromptWidth(event.nativeEvent.layout.width)
  }

  function rememberAnswer(event: LayoutChangeEvent) {
    const { x, y, width } = event.nativeEvent.layout

    setAnswer({ x, y, width })
  }

  function rememberQuestionHeight(event: LayoutChangeEvent) {
    const { height } = event.nativeEvent.layout

    setHeights(function addQuestion({ receipt }) {
      return { question: height, receipt }
    })
  }

  function rememberReceiptHeight(event: LayoutChangeEvent) {
    const { height } = event.nativeEvent.layout

    setHeights(function addReceipt({ question }) {
      return { question, receipt: height }
    })
  }

  function pickAnnouncement() {
    if (hasFailed) {
      return words.failed
    }

    if (isDone && defaultDone == false) {
      return doneLabel
    }

    return ''
  }

  if (hasLeft) {
    return null
  }

  // One that wasn't measured yet has no button to grow out of.
  const hasSeal = isMoving && answer != null

  const question = (isDone == false || isMoving) && (
    <Animated.View
      aria-hidden={isDone}
      key="question"
      onLayout={rememberQuestionHeight}
      style={[
        isMoving && styles.movingFold,
        isMoving && describeQuestionFade(progress),
        isDone && styles.untouchable,
      ]}
    >
      <Question
        actionLabel={pickActionLabel(hasFailed, actionLabel, words.tryAgain)}
        description={description}
        closeLabel={pickWhenPossible(onClose, words.notNow)}
        failedLabel={pickFailedLabel(hasFailed, words.failed)}
        hasSealInstead={hasSeal}
        icon={icon}
        isDisabled={disabled}
        isSending={isSending}
        onAction={handleAction}
        onAnswerLayout={rememberAnswer}
        onClose={leave}
        title={title}
      >
        {children}
      </Question>
    </Animated.View>
  )

  const receipt = (isDone || isMoving) && (
    <Animated.View
      aria-hidden={isDone == false}
      key="receipt"
      onLayout={rememberReceiptHeight}
      style={[
        isMoving && styles.movingFold,
        isMoving && describeReceiptFade(progress),
        isDone == false && styles.untouchable,
      ]}
    >
      <Receipt
        doneLabel={doneLabel}
        hasSealInstead={hasSeal}
        onUndo={handleUndo}
        undoLabel={pickWhenPossible(onUndo, words.undo)}
      />
    </Animated.View>
  )

  // The focus of the keyboard goes to the one that comes last.
  let shownFolds = [receipt, question]

  if (isDone) {
    shownFolds = [question, receipt]
  }

  return (
    <Entrance preset={entrance} style={[placeStyle, style]}>
      <Animated.View
        style={isLeaving && [styles.leaving, describeLeaving(promptHeight)]}
      >
        <View onLayout={promptHeight.remember} style={cardStyle}>
          <Animated.View
            onLayout={rememberWidth}
            ref={folds}
            style={[
              styles.window,
              windowStyle,
              isMoving && { height: windowHeight },
            ]}
          >
            {shownFolds}
          </Animated.View>

          {isMoving && answer != null && (
            <Seal
              {...seal}
              answer={answer}
              heights={heights}
              label={actionLabel}
              progress={progress}
              promptWidth={promptWidth}
            />
          )}
        </View>
      </Animated.View>

      <Announcement words={pickAnnouncement()} />
    </Entrance>
  )
}

// The button on its way to the sign of the receipt, or back.
function Seal({
  label,
  progress,
  answer,
  promptWidth,
  heights,
  buttonHeight,
  buttonRadius,
  signSize,
  signInset,
  sealStyle,
  sealLabelStyle,
  sealCheck,
}: SealProps) {
  const isRightToLeft = useRightToLeft()
  const { questionHeight, receiptHeight } = readFoldedHeights(heights)
  const buttonStart = readAnswerStart({ answer, promptWidth, isRightToLeft })
  const buttonBottom = questionHeight - answer.y - buttonHeight
  const signBottom = (receiptHeight - signSize) / 2

  function moveBetween(button: number, sign: number) {
    return progress.interpolate({
      inputRange: [ASKING, ANSWERED],
      outputRange: [button, sign],
    })
  }

  const sealPlace = {
    start: moveBetween(buttonStart, signInset),
    bottom: moveBetween(buttonBottom, signBottom),
    width: moveBetween(answer.width, signSize),
    height: moveBetween(buttonHeight, signSize),
    borderRadius: moveBetween(buttonRadius, signSize / 2),
  }

  const labelOpacity = progress.interpolate({
    inputRange: [ASKING, LABEL_GONE_AT],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })

  const checkOpacity = progress.interpolate({
    inputRange: [CHECK_COMES_AT, ANSWERED],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  return (
    <Animated.View
      aria-hidden={true}
      style={[styles.seal, sealStyle, sealPlace]}
    >
      <AnimatedText
        numberOfLines={1}
        style={[sealLabelStyle, { opacity: labelOpacity }]}
      >
        {label}
      </AnimatedText>

      <Animated.View style={[styles.sealCheck, { opacity: checkOpacity }]}>
        {sealCheck}
      </Animated.View>
    </Animated.View>
  )
}

// "Not now" closes the room of the prompt first, and then tells the app.
function useLeaving(onClose: (() => void) | undefined) {
  const timeScale = useTimeScale()
  const [fullHeight, setFullHeight] = useState(0)
  const [isLeaving, setIsLeaving] = useState(false)
  const [hasLeft, setHasLeft] = useState(false)
  const presence = useAnimatedValue(1)

  const tellTheApp = useEffectEvent(function tellTheApp() {
    onClose?.()
  })

  useEffect(
    function closeTheRoom() {
      if (isLeaving == false) {
        return
      }

      const closing = Animated.timing(presence, {
        toValue: 0,
        duration: LEAVE_MILLISECONDS * timeScale,
        easing: glideEase,
        useNativeDriver: false,
      })

      closing.start(function leave({ finished }) {
        if (finished) {
          setHasLeft(true)
          tellTheApp()
        }
      })

      return function stopClosing() {
        closing.stop()
      }
    },
    [isLeaving, presence, timeScale],
  )

  function leave() {
    setIsLeaving(true)
  }

  function rememberHeight(event: LayoutChangeEvent) {
    if (isLeaving == false) {
      setFullHeight(event.nativeEvent.layout.height)
    }
  }

  const promptHeight = { presence, fullHeight, remember: rememberHeight }

  return { promptHeight, isLeaving, hasLeft, leave }
}

function describeLeaving({ presence, fullHeight }: PromptHeight) {
  return {
    height: presence.interpolate({
      inputRange: [0, 1],
      outputRange: [0, fullHeight],
    }),
    opacity: presence,
  }
}

function describeQuestionFade(progress: Animated.Value) {
  return {
    opacity: progress.interpolate({
      inputRange: [ASKING, QUESTION_GONE_AT],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    }),
  }
}

function describeReceiptFade(progress: Animated.Value) {
  return {
    opacity: progress.interpolate({
      inputRange: [RECEIPT_COMES_AT, ANSWERED],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    }),
  }
}

function pickArrivingFold(isMoving: boolean, isDone: boolean) {
  if (isMoving == false) {
    return null
  }

  if (isDone) {
    return 'receipt'
  }

  return 'question'
}

function pickActionLabel(
  hasFailed: boolean,
  actionLabel: string,
  tryAgainLabel: string,
) {
  if (hasFailed) {
    return tryAgainLabel
  }

  return actionLabel
}

function pickFailedLabel(hasFailed: boolean, failedLabel: string) {
  if (hasFailed) {
    return failedLabel
  }

  return null
}

function pickWhenPossible(onPress: (() => void) | undefined, label: string) {
  if (onPress == null) {
    return null
  }

  return label
}

const styles = StyleSheet.create({
  window: {
    overflow: 'hidden',
  },
  leaving: {
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  // Both folds stand on the lower edge, where the button is.
  movingFold: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    end: 0,
  },
  untouchable: {
    pointerEvents: 'none',
  },
  seal: {
    position: 'absolute',
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  sealCheck: {
    position: 'absolute',
  },
})
