import { type ReactNode, useEffect, useState } from 'react'
import {
  type Animated,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import { DeleteHoldButton, type DeleteHoldWords } from './delete-account-hold'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenRow, ScreenRowGroup } from './screen-row'

export interface AccountLoss {
  id: string
  count: number
  // What it is, such as photos.
  label: string
}

export interface LeavingReason {
  id: string
  label: string
  // A smaller step that solves it without deleting, such as turning emails off.
  instead?: { label: string; onPress: () => void }
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    deleteAccountScreen: DeleteAccountWords
  }
}

export interface DeleteAccountWords
  extends DeleteHoldWords,
    Pick<SharedWords, 'back' | 'close'> {
  title: string
  line: string
  export: string
  exportLine: string
  why: string
  whyNote: string
  failed: string
  deletedTitle: string
  // Without a date, everything is gone at once.
  deletedLine: string
  deletedUntilLine: (date: string) => string
}

interface DeleteAccountScreenProps {
  losses: readonly AccountLoss[]
  reasons?: readonly LeavingReason[]
  // The day the last copy is gone. Until then, signing in brings all of it back.
  goneOn?: Date
  onDelete: (answer: {
    reasonId: string | null
  }) => ScreenAnswer | Promise<ScreenAnswer>
  onExport?: (() => void) | undefined
  onDone?: (() => void) | undefined
  onBack?: (() => void) | undefined
  // Writes numbers and dates the way people do there, such as he or de-DE.
  locale?: string
  picture?: ReactNode
  insets?: ScreenInsets
  words?: Partial<DeleteAccountWords>
  style?: StyleProp<ViewStyle>
}

const englishWords = {
  title: 'Delete your account',
  line: 'This goes with it, for you and for everyone you shared it with.',
  export: 'Take a copy with you',
  exportLine: 'We email you everything as one file',
  why: 'What made you decide?',
  whyNote: 'You don’t have to answer.',
  hold: 'Hold to delete',
  keepHolding: 'Keep holding to delete',
  pressAgain: 'Press again to delete',
  failed: 'Nothing was deleted. Check your connection and try again.',
  deletedTitle: 'Your account is deleted',
  deletedLine: 'Everything is gone, and we won’t email you again.',
  deletedUntilLine: function writeUntil(date: string) {
    return `Changed your mind? Sign in before ${date} and all of it comes back. After that it’s gone for good.`
  },
}

export function DeleteAccountScreen({
  losses,
  reasons = [],
  goneOn,
  onDelete,
  onExport,
  onDone,
  onBack,
  locale: passedLocale,
  picture,
  insets = NO_INSETS,
  words: passedWords,
  style,
}: DeleteAccountScreenProps) {
  const words = useWords('deleteAccountScreen', englishWords, passedWords)
  const locale = useLocale(passedLocale)
  const design = useDesign()
  const styles = useStyles(createStyles)
  const [reasonId, setReasonId] = useState<string | null>(null)
  const [isDeleted, setIsDeleted] = useState(false)
  const { isSending, problem, send } = useScreenSend(words.failed)

  const holdProgress = useAnimatedValue(0)

  function deleteAccount() {
    send(async function askApp() {
      try {
        const foundProblem = await onDelete({ reasonId })

        if (foundProblem == null) {
          setIsDeleted(true)
        } else {
          holdProgress.setValue(0)
        }

        return foundProblem
      } catch (error) {
        // Nothing was deleted, so the numbers come back.
        holdProgress.setValue(0)
        throw error
      }
    })
  }

  if (isDeleted) {
    let deletedLine = words.deletedLine

    if (goneOn != null) {
      const lastDay = goneOn.toLocaleDateString(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })

      deletedLine = words.deletedUntilLine(lastDay)
    }

    return (
      <ScreenFrame
        footer={
          onDone != null && (
            <ScreenButton label={words.close} onPress={onDone} />
          )
        }
        insets={insets}
        line={deletedLine}
        placement="middle"
        style={style}
        title={words.deletedTitle}
      >
        <Announcement words={`${words.deletedTitle}. ${deletedLine}`} />
      </ScreenFrame>
    )
  }

  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={
        <>
          <View accessibilityLiveRegion="polite">
            {problem != null && (
              <Text style={styles.problem}>{problem.message}</Text>
            )}
          </View>

          <DeleteHoldButton
            isWaiting={isSending}
            progress={holdProgress}
            words={words}
            onHeld={deleteAccount}
          />
        </>
      }
      insets={insets}
      line={words.line}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      <View style={styles.losses}>
        {losses.map(function showLoss(loss) {
          return (
            <LossCount
              count={loss.count}
              key={loss.id}
              label={loss.label}
              locale={locale}
              progress={holdProgress}
            />
          )
        })}
      </View>

      {onExport != null && (
        <ScreenRowGroup>
          <ScreenRow
            line={words.exportLine}
            sign={
              <Icon
                color={design.foreground}
                height={22}
                name="download"
                width={22}
              />
            }
            title={words.export}
            onPress={onExport}
          />
        </ScreenRowGroup>
      )}

      {reasons.length > 0 && (
        <View accessibilityRole="radiogroup">
          <ScreenRowGroup note={words.whyNote} title={words.why}>
            {reasons.map(function showReason(reason) {
              const isChosen = reason.id == reasonId

              return (
                <View key={reason.id}>
                  <ScreenRow
                    selected={isChosen}
                    title={reason.label}
                    onPress={function chooseReason() {
                      setReasonId(reason.id)
                    }}
                  />

                  {isChosen && reason.instead != null && (
                    <Pressable
                      accessibilityRole="button"
                      style={styles.instead}
                      onPress={reason.instead.onPress}
                    >
                      <Text style={styles.insteadWords}>
                        {reason.instead.label}
                      </Text>
                    </Pressable>
                  )}
                </View>
              )
            })}
          </ScreenRowGroup>
        </View>
      )}
    </ScreenFrame>
  )
}

interface LossCountProps {
  count: number
  label: string
  locale: string | undefined
  progress: Animated.Value
}

// The number runs down while the button is held, and comes back when it is let go.
function LossCount({ count, label, locale, progress }: LossCountProps) {
  const styles = useStyles(createStyles)
  const [shownCount, setShownCount] = useState(count)

  useEffect(
    function countDownWithHold() {
      const listenerId = progress.addListener(function follow({ value }) {
        setShownCount(Math.ceil(count * (1 - value)))
      })

      return function stopFollowing() {
        progress.removeListener(listenerId)
      }
    },
    [count, progress],
  )

  return (
    <View
      accessibilityLabel={`${count.toLocaleString(locale)} ${label}`}
      accessible
      style={styles.loss}
    >
      <Text
        style={[
          styles.count,
          shownCount != count && styles.countMoving,
          shownCount == 0 && styles.countGone,
        ]}
      >
        {shownCount.toLocaleString(locale)}
      </Text>
      <Text style={styles.lossLabel}>{label}</Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    losses: {
      gap: 6,
    },
    loss: {
      flexDirection: 'row',
      alignItems: 'baseline',
      flexWrap: 'wrap',
      columnGap: 10,
    },
    count: {
      color: design.foreground,
      fontSize: 40,
      fontWeight: '600',
      letterSpacing: -1.4,
      lineHeight: 48,
    },
    // Digits of one width, so the words beside them don't tremble.
    countMoving: {
      fontVariant: ['tabular-nums'],
    },
    countGone: {
      color: design.destructiveInk,
    },
    lossLabel: {
      color: design.mutedForeground,
      fontSize: 17,
      lineHeight: 24,
    },
    instead: {
      minHeight: 44,
      justifyContent: 'center',
      paddingBottom: 8,
    },
    insteadWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 21,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
