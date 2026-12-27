import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { Announcement } from './announcement'
import { CheckMark } from './check-mark'
import { copyText } from './copy-text'
import { Entrance, type EntrancePreset } from './entrance'
import { Icon } from './icon'
import { canUseNativeDriver } from './native-driver'
import { ActionButton } from './reply-actions-button'
import { Reasons } from './reply-actions-reasons'
import { type ReplyVote, Thumb } from './reply-actions-thumb'
import { useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export type { ReplyVote } from './reply-actions-thumb'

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
  copyLabel?: string
  copiedLabel?: string
  retryLabel?: string
  shareLabel?: string
  goodLabel?: string
  badLabel?: string
  reasonsLabel?: string
  thanksLabel?: string
  closeLabel?: string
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
  reasons = DEFAULT_REASONS,
  onReasonPress,
  label = 'About this answer',
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  retryLabel = 'Try again',
  shareLabel = 'Share',
  goodLabel = 'Good answer',
  badLabel = 'Bad answer',
  reasonsLabel = 'What was wrong with it?',
  thanksLabel = 'Thank you. That helps.',
  closeLabel = 'Close',
  style,
  entrance = 'rise',
}: ReplyActionsProps) {
  const [ownVote, setOwnVote] = useState(defaultVote)
  const [reasonStep, setReasonStep] = useState<ReasonStep>('closed')
  const [isAnswered, setIsAnswered] = useState(false)
  const [isTouched, setIsTouched] = useState(false)
  const [hasFocus, setHasFocus] = useState(false)
  const shownVote = pickVote(vote, ownVote)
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

    setOwnVote(nextVote)
    onVoteChange?.(nextVote)

    if (nextVote == 'bad' && reasons.length > 0) {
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
          aria-label={label}
          role="group"
          style={[looks.row, { opacity: ink }]}
        >
          <CopyAction
            copiedLabel={copiedLabel}
            label={copyLabel}
            onCopy={onCopy}
            text={text}
          />

          {onVoteChange != null && (
            <ActionButton
              chosen={shownVote == 'good'}
              label={goodLabel}
              move="rock"
              onPress={handleGoodPress}
            >
              <Thumb isChosen={shownVote == 'good'} vote="good" />
            </ActionButton>
          )}

          {onVoteChange != null && (
            <ActionButton
              chosen={shownVote == 'bad'}
              label={badLabel}
              move="rock"
              onPress={handleBadPress}
            >
              <Thumb isChosen={shownVote == 'bad'} vote="bad" />
            </ActionButton>
          )}

          {onRetry != null && (
            <ActionButton label={retryLabel} move="turn" onPress={onRetry}>
              <Icon color="mutedForeground" name="refresh" width={ICON_SIDE} />
            </ActionButton>
          )}

          {onShare != null && (
            <ActionButton label={shareLabel} onPress={onShare}>
              <Icon color="mutedForeground" name="share" width={ICON_SIDE} />
            </ActionButton>
          )}
        </Animated.View>
      </Entrance>

      <Reasons
        closeLabel={closeLabel}
        isAnswered={isAnswered}
        isOpen={isAskingWhy}
        onClose={closeReasons}
        onReasonPress={handleReasonPress}
        reasons={reasons}
        thanksLabel={thanksLabel}
        title={reasonsLabel}
      />
    </View>
  )
}

function CopyAction({ text, label, copiedLabel, onCopy }: CopyActionProps) {
  const theme = useTheme()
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
          <CheckMark color={theme.primaryInk} />
        </ActionButton>
        <Announcement words={copiedLabel} />
      </>
    )
  }

  return (
    <ActionButton label={label} onPress={handlePress}>
      <Icon color="mutedForeground" name="copy" width={ICON_SIDE} />
    </ActionButton>
  )
}

// Older answers keep their row, only lighter, so nobody has to look for it.
function useInk(isNeeded: boolean): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const [ink] = useState(function createInk() {
    return new Animated.Value(pickInk(isNeeded))
  })

  useEffect(
    function changeInk() {
      const change = Animated.timing(ink, {
        toValue: pickInk(isNeeded),
        duration: pickMotionMilliseconds(isMotionReduced, INK_MILLISECONDS),
        useNativeDriver: canUseNativeDriver(),
      })

      change.start()

      return function stopChange() {
        change.stop()
      }
    },
    [ink, isNeeded, isMotionReduced],
  )

  return ink
}

function pickInk(isNeeded: boolean): number {
  if (isNeeded) {
    return 1
  }

  return QUIET_INK
}

function pickVote(
  vote: ReplyVote | null | undefined,
  ownVote: ReplyVote | null,
): ReplyVote | null {
  if (vote === undefined) {
    return ownVote
  }

  return vote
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

const DEFAULT_REASONS = [
  'Not correct',
  'Not what I asked',
  'Too long',
  'Something else',
]

const ICON_SIDE = 18
const QUIET_INK = 0.45
const INK_MILLISECONDS = 180
const COPIED_MILLISECONDS = 2000
const THANKS_MILLISECONDS = 2000

// The first icon stands exactly under the first letter of the answer.
const ROW_EDGE = -9

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginStart: ROW_EDGE,
  },
})
