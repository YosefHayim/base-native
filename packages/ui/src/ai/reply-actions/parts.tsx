// How the actions under an answer work. How they look is in reply-actions.tsx.
import { type ReactNode, useEffect, useState } from 'react'
import { Animated, type StyleProp, View, type ViewStyle } from 'react-native'

import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { copyText } from '../device/copy-text'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { ActionButton } from './reply-actions-button'
import type { ReplyVote } from './reply-actions-thumb'
import {
  englishReplyActionsWords,
  type ReplyActionsWords,
} from './reply-actions-words'

type ReasonStep = 'closed' | 'asking' | 'answered'

export interface ReplyActionsProps {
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

export type ReplyActionsState = ReturnType<typeof useReplyActions>

interface ReplyActionsBoxProps {
  replyActions: ReplyActionsState
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ReplyActionsRowProps {
  replyActions: ReplyActionsState
  entrance: EntrancePreset | undefined
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface CopyActionProps {
  text: string
  words: ReplyActionsWords
  onCopy: ((text: string) => void | Promise<void>) | undefined
  copyIcon: ReactNode
  copiedIcon: ReactNode
}

// How light the row of an older answer is.
const QUIET_INK = 0.45
const INK_MILLISECONDS = 180
const COPIED_MILLISECONDS = 2000
const THANKS_MILLISECONDS = 2000

export function useReplyActions({
  quiet: isQuiet = false,
  vote,
  defaultVote = null,
  onVoteChange,
  reasons,
  onReasonPress,
  label,
  words: passedWords,
}: ReplyActionsProps) {
  const words = useWords('replyActions', englishReplyActionsWords, {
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

      const closing = setTimeout(function closeReasonsLater() {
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

  return {
    words,
    offeredReasons,
    shownVote,
    isAnswered,
    isAskingWhy,
    ink,
    setIsTouched,
    setHasFocus,
    handleGoodPress,
    handleBadPress,
    handleReasonPress,
    closeReasons,
  }
}

// Knows when a mouse or the keyboard is on the answer.
export function ReplyActionsBox({
  replyActions,
  style,
  children,
}: ReplyActionsBoxProps) {
  function handlePointerEnter() {
    replyActions.setIsTouched(true)
  }

  function handlePointerLeave() {
    replyActions.setIsTouched(false)
  }

  function handleFocus() {
    replyActions.setHasFocus(true)
  }

  function handleBlur() {
    replyActions.setHasFocus(false)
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
    </View>
  )
}

export function ReplyActionsRow({
  replyActions,
  entrance,
  style,
  children,
}: ReplyActionsRowProps) {
  return (
    <Entrance preset={entrance}>
      <Animated.View
        aria-label={replyActions.words.aboutThisAnswer}
        role="group"
        style={[style, { opacity: replyActions.ink }]}
      >
        {children}
      </Animated.View>
    </Entrance>
  )
}

export function CopyAction({
  text,
  words,
  onCopy,
  copyIcon,
  copiedIcon,
}: CopyActionProps) {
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
        <ActionButton label={words.copied} onPress={handlePress}>
          {copiedIcon}
        </ActionButton>
        <Announcement words={words.copied} />
      </>
    )
  }

  return (
    <ActionButton label={words.copy} onPress={handlePress}>
      {copyIcon}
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
