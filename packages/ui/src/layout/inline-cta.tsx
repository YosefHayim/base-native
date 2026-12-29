import {
  type ComponentRef,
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
  View,
  type ViewStyle,
} from 'react-native'
import { Button, readButtonHeight } from '../buttons/button'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { useIsRightToLeft } from '../design/shared-direction'
import { AnimatedText, Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { keepFocusInNewSheet } from '../device/cross-fade-focus'
import { glideEase } from '../hooks/use-glide'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { CheckMark } from '../icons/check-mark'
import { Icon, type IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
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
  failedLabel?: string
  undoLabel?: string
  closeLabel?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface QuestionProps {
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
  onAnswerLayout: (place: AnswerPlace) => void
}

interface ReceiptProps {
  doneLabel: string
  undoLabel: string | null
  hasSealInstead: boolean
  onUndo: () => void
}

interface SealProps {
  label: string
  progress: Animated.Value
  answer: AnswerPlace
  promptWidth: number
  heights: FoldHeights
}

// One question with one answer. The pressed button shrinks into the sign of a
// line that says what happened, and the rest of the room goes back to the page.
export function InlineCta({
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
  failedLabel,
  undoLabel,
  closeLabel,
  style,
  entrance,
}: InlineCtaProps) {
  const words = useWords('inlineCta', englishWords, {
    failed: failedLabel,
    undo: undoLabel,
    notNow: closeLabel,
  })
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const folds = useRef<ComponentRef<typeof View>>(null)
  const [storedDone, setStoredDone] = useState(defaultDone)
  const [isSending, setIsSending] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)
  const [promptWidth, setPromptWidth] = useState(0)
  const [answer, setAnswer] = useState<AnswerPlace | null>(null)
  const [heights, setHeights] = useState<FoldHeights>({
    question: null,
    receipt: null,
  })

  const isDone = done ?? storedDone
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
    setStoredDone(true)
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
    setStoredDone(false)
    onUndo?.()
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setPromptWidth(event.nativeEvent.layout.width)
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
        isMoving && looks.movingFold,
        isMoving && describeQuestionFade(progress),
        isDone && looks.untouchable,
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
        onAnswerLayout={setAnswer}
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
        isMoving && looks.movingFold,
        isMoving && describeReceiptFade(progress),
        isDone == false && looks.untouchable,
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
    <Entrance preset={entrance} style={[looks.place, style]}>
      <Animated.View
        style={isLeaving && [looks.leaving, describeLeaving(promptHeight)]}
      >
        <View onLayout={promptHeight.remember} style={looks.card}>
          <Animated.View
            onLayout={rememberWidth}
            ref={folds}
            style={[looks.window, isMoving && { height: windowHeight }]}
          >
            {shownFolds}
          </Animated.View>

          {isMoving && answer != null && (
            <Seal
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

function Question({
  title,
  description,
  icon,
  children,
  actionLabel,
  closeLabel,
  failedLabel,
  isSending,
  isDisabled,
  hasSealInstead,
  onAction,
  onClose,
  onAnswerLayout,
}: QuestionProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  function rememberAnswer(event: LayoutChangeEvent) {
    const { x, y, width } = event.nativeEvent.layout

    onAnswerLayout({ x, y, width })
  }

  return (
    <View style={looks.question}>
      <View style={looks.copy}>
        {icon != null && (
          <View aria-hidden={true} style={looks.icon}>
            <Icon color={design.foreground} name={icon} />
          </View>
        )}

        <View style={looks.words}>
          <Text style={looks.title}>{title}</Text>

          {failedLabel != null && (
            <Text style={looks.failed}>{failedLabel}</Text>
          )}

          {failedLabel == null && description != null && (
            <Text style={looks.description}>{description}</Text>
          )}

          {children != null && <View style={looks.needed}>{children}</View>}
        </View>
      </View>

      <View
        onLayout={rememberAnswer}
        style={[looks.answers, children != null && looks.answersBesideField]}
      >
        <View style={hasSealInstead && looks.hidden}>
          <Button
            disabled={isDisabled}
            entrance="none"
            label={actionLabel}
            onPress={onAction}
            size="lg"
            status={pickButtonStatus(isSending)}
          />
        </View>

        {closeLabel != null && (
          <Button
            disabled={isSending}
            entrance="none"
            label={closeLabel}
            onPress={onClose}
            size="sm"
            variant="ghost"
          />
        )}
      </View>
    </View>
  )
}

function Receipt({
  doneLabel,
  undoLabel,
  hasSealInstead,
  onUndo,
}: ReceiptProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <View style={looks.receipt}>
      <View
        aria-hidden={true}
        style={[looks.sign, hasSealInstead && looks.hidden]}
      >
        <CheckMark color={design.primaryForeground} />
      </View>

      <Text style={looks.doneLabel}>{doneLabel}</Text>

      {undoLabel != null && (
        <Button
          entrance="none"
          label={undoLabel}
          onPress={onUndo}
          size="sm"
          variant="ghost"
        />
      )}
    </View>
  )
}

// The button on its way to the sign of the receipt, or back.
function Seal({ label, progress, answer, promptWidth, heights }: SealProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isRightToLeft = useIsRightToLeft()
  const { questionHeight, receiptHeight } = readFoldedHeights(heights)
  const buttonHeight = readButtonHeight(design, 'lg')
  const buttonStart = readAnswerStart({ answer, promptWidth, isRightToLeft })
  const buttonBottom = questionHeight - answer.y - buttonHeight
  const signBottom = (receiptHeight - SIGN_SIDE) / 2

  function moveBetween(button: number, sign: number) {
    return progress.interpolate({
      inputRange: [ASKING, ANSWERED],
      outputRange: [button, sign],
    })
  }

  const sealLook = {
    start: moveBetween(buttonStart, design.dialogGap),
    bottom: moveBetween(buttonBottom, signBottom),
    width: moveBetween(answer.width, SIGN_SIDE),
    height: moveBetween(buttonHeight, SIGN_SIDE),
    borderRadius: moveBetween(design.radiusMedium, SIGN_SIDE / 2),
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
    <Animated.View aria-hidden={true} style={[looks.seal, sealLook]}>
      <AnimatedText
        numberOfLines={1}
        style={[looks.sealLabel, { opacity: labelOpacity }]}
      >
        {label}
      </AnimatedText>

      <Animated.View style={[looks.sealCheck, { opacity: checkOpacity }]}>
        <CheckMark color={design.primaryForeground} />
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
  const [presence] = useState(function createPresence() {
    return new Animated.Value(1)
  })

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

interface PromptHeight {
  presence: Animated.Value
  fullHeight: number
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

function pickButtonStatus(isSending: boolean) {
  if (isSending) {
    return 'loading'
  }

  return 'idle'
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

const ASKING = 0
const ANSWERED = 1
const LABEL_GONE_AT = 0.35
const QUESTION_GONE_AT = 0.7
// Not before the button is so small that it stands beside the words.
const RECEIPT_COMES_AT = 0.85
const CHECK_COMES_AT = 0.6
const LEAVE_MILLISECONDS = 280

const WIDEST_PROMPT = 640
const LINE = 1
const SIGN_SIDE = 24
// With less room than this, the button takes a line of its own.
const COMFORTABLE_COPY_WIDTH = 260
// The copy takes the room that is left, and an own line belongs to the button.
const TAKES_MOST_ROOM = 1000

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    place: {
      width: '100%',
      maxWidth: WIDEST_PROMPT,
    },
    card: {
      borderWidth: LINE,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    window: {
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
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
    hidden: {
      opacity: 0,
    },
    question: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.dialogGap,
      padding: design.dialogGap,
    },
    copy: {
      flexGrow: TAKES_MOST_ROOM,
      flexShrink: 1,
      flexBasis: COMFORTABLE_COPY_WIDTH,
      flexDirection: 'row',
      gap: design.dialogGap - design.captionGap / 2,
    },
    icon: {
      paddingTop: 1,
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: design.captionGap / 2,
    },
    title: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      lineHeight: Math.round(design.bodySize * 1.35),
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: Math.round(design.labelSize * 1.45),
    },
    failed: {
      color: design.destructiveInk,
      fontSize: design.labelSize,
      lineHeight: Math.round(design.labelSize * 1.45),
    },
    needed: {
      marginTop: design.actionGap,
    },
    // On a phone a row wraps only when a second child may shrink as well.
    answers: {
      flexGrow: 1,
      flexShrink: 1,
      gap: design.captionGap,
    },
    answersBesideField: {
      alignSelf: 'flex-end',
    },
    receipt: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap - design.captionGap / 2,
      minHeight: SIGN_SIDE + design.dialogGap * 2,
      paddingStart: design.dialogGap,
      paddingEnd: design.actionGap,
      paddingVertical: design.actionGap,
    },
    sign: {
      width: SIGN_SIDE,
      height: SIGN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SIGN_SIDE / 2,
      backgroundColor: design.primary,
    },
    doneLabel: {
      flex: 1,
      minWidth: 0,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: Math.round(design.labelSize * 1.45),
    },
    seal: {
      position: 'absolute',
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.primary,
      pointerEvents: 'none',
    },
    sealLabel: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    sealCheck: {
      position: 'absolute',
    },
  })

  return looks
}

prepareLooks(describeLooks)
