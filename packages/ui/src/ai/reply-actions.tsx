import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { useDesign } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { copyText } from '../device/copy-text'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { CheckMark } from '../icons/check-mark'
import { CopyIcon } from '../icons/single/copy-glyph'
import { RefreshIcon } from '../icons/single/refresh-glyph'
import { ShareIcon } from '../icons/single/share-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { ActionButton } from './reply-actions-button'
import { Reasons } from './reply-actions-reasons'
import { type ReplyVote, Thumb } from './reply-actions-thumb'

export type { ReplyVote } from './reply-actions-thumb'

interface ReplyActionsWords
  extends Pick<SharedWords, 'copy' | 'copied' | 'tryAgain' | 'close'> {
  whatWasWrong: string
  thanks: string
  notCorrect: string
  notWhatIAsked: string
  tooLong: string
  somethingElse: string
  aboutThisAnswer: string
  share: string
  goodAnswer: string
  badAnswer: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    replyActions: ReplyActionsWords
  }
}

type ReasonStep = 'closed' | 'asking' | 'answered'

interface ReplyActionsProps {
  text: string
  children?: ReactNode
  quiet?: boolean
  onCopy?: (text: string) => void | Promise<void>
  onRetry?: () => void
  onShare?: () => void
  vote?: ReplyVote | null
  defaultVote?: ReplyVote | null
  onVoteChange?: (vote: ReplyVote | null) => void
  reasons?: readonly string[]
  onReasonPress?: (reason: string) => void
  label?: string
  words?: SomeWords<ReplyActionsWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CopyActionProps {
  text: string
  label: string
  copiedLabel: string
  onCopy: ((text: string) => void | Promise<void>) | undefined
}

export function ReplyActions({
  text,
  children,
  quiet: isQuiet = false,
  onCopy,
  onRetry,
  onShare,
  vote,
  defaultVote = null,
  onVoteChange,
  reasons,
  onReasonPress,
  label,
  words: passedWords,
  style,
  entrance,
}: ReplyActionsProps) {
  const words = useWords('replyActions', englishWords, {
    ...passedWords,
    aboutThisAnswer: label ?? passedWords?.aboutThisAnswer,
  })
  const offeredReasons = reasons ?? [
    words.notCorrect,
    words.notWhatIAsked,
    words.tooLong,
    words.somethingElse,
  ]
  const [shownVote, setShownVote] = useOwnValue(vote, defaultVote, onVoteChange)
  const [reasonStep, setReasonStep] = useState<ReasonStep>('closed')
  const [isAnswered, setIsAnswered] = useState(false)
  const [isTouched, setIsTouched] = useState(false)
  const [hasFocus, setHasFocus] = useState(false)
  const isAskingWhy = shownVote == 'bad' && reasonStep != 'closed'
  const isNeeded = isQuiet == false || isTouched || hasFocus || isAskingWhy
  const ink = useInk(isNeeded || shownVote != null)

  useEffect(
    function closeAfterThanks() {
      if (reasonStep != 'answered') {
        return
      }

      const closing = setTimeout(function closeReasons() {
        setReasonStep('closed')
      }, THANKS_MILLISECONDS)

      return function stopClosing() {
        clearTimeout(closing)
      }
    },
    [reasonStep],
  )

  function changeVote(pressedVote: ReplyVote) {
    const nextVote = pickNextVote(shownVote, pressedVote)

    setShownVote(nextVote)

    if (nextVote == 'bad' && offeredReasons.length > 0) {
      setIsAnswered(false)
      setReasonStep('asking')
      return
    }

    setReasonStep('closed')
  }

  function handleGoodPress() {
    changeVote('good')
  }

  function handleBadPress() {
    changeVote('bad')
  }

  function handleReasonPress(reason: string) {
    if (reasonStep != 'asking') {
      return
    }

    setIsAnswered(true)
    setReasonStep('answered')
    onReasonPress?.(reason)
  }

  function closeReasons() {
    setReasonStep('closed')
  }

  function handlePointerEnter() {
    setIsTouched(true)
  }

  function handlePointerLeave() {
    setIsTouched(false)
  }

  function handleFocus() {
    setHasFocus(true)
  }

  function handleBlur() {
    setHasFocus(false)
  }

  return (
    <View
      onBlur={handleBlur}
      onFocus={handleFocus}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={style}
    >
      {children}

      <Entrance preset={entrance}>
        <Animated.View
          aria-label={words.aboutThisAnswer}
          role="group"
          style={[styles.row, { opacity: ink }]}
        >
          <CopyAction
            copiedLabel={words.copied}
            label={words.copy}
            onCopy={onCopy}
            text={text}
          />

          {onVoteChange != null && (
            <ActionButton
              chosen={shownVote == 'good'}
              label={words.goodAnswer}
              move="rock"
              onPress={handleGoodPress}
            >
              <Thumb isChosen={shownVote == 'good'} vote="good" />
            </ActionButton>
          )}

          {onVoteChange != null && (
            <ActionButton
              chosen={shownVote == 'bad'}
              label={words.badAnswer}
              move="rock"
              onPress={handleBadPress}
            >
              <Thumb isChosen={shownVote == 'bad'} vote="bad" />
            </ActionButton>
          )}

          {onRetry != null && (
            <ActionButton label={words.tryAgain} move="turn" onPress={onRetry}>
              <RefreshIcon color="mutedForeground" width={ICON_SIDE} />
            </ActionButton>
          )}

          {onShare != null && (
            <ActionButton label={words.share} onPress={onShare}>
              <ShareIcon color="mutedForeground" width={ICON_SIDE} />
            </ActionButton>
          )}
        </Animated.View>
      </Entrance>

      <Reasons
        closeLabel={words.close}
        isAnswered={isAnswered}
        isOpen={isAskingWhy}
        onClose={closeReasons}
        onReasonPress={handleReasonPress}
        reasons={offeredReasons}
        thanksLabel={words.thanks}
        title={words.whatWasWrong}
      />
    </View>
  )
}

function CopyAction({ text, label, copiedLabel, onCopy }: CopyActionProps) {
  const design = useDesign()
  const [copyCount, setCopyCount] = useState(0)
  const [isCopied, setIsCopied] = useState(false)

  useEffect(
    function goBackAfterAWhile() {
      if (copyCount == 0) {
        return
      }

      const waiting = setTimeout(function showCopyAgain() {
        setIsCopied(false)
      }, COPIED_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(waiting)
      }
    },
    [copyCount],
  )

  async function handlePress() {
    const didCopy = await copyText(text, onCopy)

    if (didCopy) {
      setIsCopied(true)
      setCopyCount(copyCount + 1)
    }
  }

  if (isCopied) {
    return (
      <>
        <ActionButton label={copiedLabel} onPress={handlePress}>
          <CheckMark color={design.primaryInk} />
        </ActionButton>
        <Announcement words={copiedLabel} />
      </>
    )
  }

  return (
    <ActionButton label={label} onPress={handlePress}>
      <CopyIcon color="mutedForeground" width={ICON_SIDE} />
    </ActionButton>
  )
}

// Older answers keep their row, only lighter, so nobody has to look for it.
function useInk(isNeeded: boolean): Animated.Value {
  const timeScale = useTimeScale()
  const ink = useAnimatedValue(pickInk(isNeeded))

  useEffect(
    function changeInk() {
      const change = Animated.timing(ink, {
        toValue: pickInk(isNeeded),
        duration: INK_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      change.start()

      return function stopChange() {
        change.stop()
      }
    },
    [ink, isNeeded, timeScale],
  )

  return ink
}

function pickInk(isNeeded: boolean): number {
  if (isNeeded) {
    return 1
  }

  return QUIET_INK
}

// The same thumb again takes the vote back.
function pickNextVote(
  shownVote: ReplyVote | null,
  pressedVote: ReplyVote,
): ReplyVote | null {
  if (shownVote == pressedVote) {
    return null
  }

  return pressedVote
}

const englishWords = {
  whatWasWrong: 'What was wrong with it?',
  thanks: 'Thank you. That helps.',
  notCorrect: 'Not correct',
  notWhatIAsked: 'Not what I asked',
  tooLong: 'Too long',
  somethingElse: 'Something else',
  // Only heard, with a screen reader.
  aboutThisAnswer: 'About this answer',
  share: 'Share',
  goodAnswer: 'Good answer',
  badAnswer: 'Bad answer',
}

const ICON_SIDE = 18
const QUIET_INK = 0.45
const INK_MILLISECONDS = 180
const COPIED_MILLISECONDS = 2000
const THANKS_MILLISECONDS = 2000

// The first icon stands exactly under the first letter of the answer.
const ROW_EDGE = -9

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginStart: ROW_EDGE,
  },
})
