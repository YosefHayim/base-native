import {
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  AccessibilityInfo,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { copyText } from '../device/copy-text'
import { useIsInBuiltPage } from '../hooks/use-is-in-built-page'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { CheckIcon } from '../icons/single/check-glyph'
import {
  Illustration,
  type IllustrationSubject,
} from '../illustrations/illustration'
import { Text } from '../words-and-labels/text'
import {
  countMinutesLeft,
  isSameDay,
  pickSecondsUntilNextTry,
} from './problem-screen-waits'
import {
  englishProblemScreenWords,
  type ProblemScreenWords,
  type ProblemWords,
} from './problem-screen-words'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'

export type ProblemKind =
  'offline' | 'update' | 'maintenance' | 'not-found' | 'broken'

export type { ProblemWords } from './problem-screen-words'

interface ProblemScreenProps {
  kind: ProblemKind
  // Return nothing when it works again, or the problem to show.
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  // Opens the page of your app in the store.
  onUpdate?: (() => void) | undefined
  onGoBack?: (() => void) | undefined
  onReport?: (() => void) | undefined
  // The button under the good news, once onRetry worked.
  onDone?: (() => void) | undefined
  // When the maintenance ends. The screen checks by itself at that time.
  backAt?: Date | undefined
  // What support needs to find this problem. A press copies it.
  reference?: string | undefined
  // A phone has no clipboard without a package, so the app copies.
  onCopyReference?: ((reference: string) => void | Promise<void>) | undefined
  words?: Partial<ProblemWords> | undefined
  picture?: ReactNode
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

// The app's list holds all five problems. One screen shows the words of one.
function pickProblemWords(
  kind: ProblemKind,
  words: ProblemScreenWords,
): ProblemWords {
  switch (kind) {
    case 'offline':
      return {
        ...words,
        title: words.offlineTitle,
        line: words.offlineLine,
        main: words.tryAgain,
        fixedTitle: words.offlineFixedTitle,
        failed: words.offlineFailed,
      }

    case 'update':
      return {
        ...words,
        title: words.updateTitle,
        line: words.updateLine,
        main: words.updateMain,
        goBack: words.updateGoBack,
        failed: words.updateFailed,
      }

    case 'maintenance':
      return {
        ...words,
        title: words.maintenanceTitle,
        line: words.maintenanceLine,
        main: words.maintenanceMain,
        fixedTitle: words.maintenanceFixedTitle,
        failed: words.maintenanceFailed,
      }

    case 'not-found':
      return {
        ...words,
        title: words.notFoundTitle,
        line: words.notFoundLine,
        main: words.goBack,
        failed: words.notFoundFailed,
      }

    case 'broken':
      return {
        ...words,
        title: words.brokenTitle,
        line: words.brokenLine,
        main: words.tryAgain,
        failed: words.brokenFailed,
      }
  }
}

const drawings: Record<ProblemKind, IllustrationSubject | 'tool' | 'plug'> = {
  offline: 'cloud',
  update: 'box',
  maintenance: 'tool',
  'not-found': 'documents',
  broken: 'plug',
}

export function ProblemScreen({
  kind,
  onRetry,
  onUpdate,
  onGoBack,
  onReport,
  onDone,
  backAt,
  reference,
  onCopyReference,
  words: passedWords,
  picture,
  insets,
  style,
}: ProblemScreenProps) {
  const appWords = useWords('problemScreen', englishProblemScreenWords)
  const words = { ...pickProblemWords(kind, appWords), ...passedWords }
  const styles = useStyles(createStyles)
  // The good news belongs to one problem. The next kind starts again.
  const [fixedKind, setFixedKind] = useState<ProblemKind | null>(null)
  const isFixed = fixedKind == kind
  const { isSending, problem, send } = useScreenSend(words.failed)

  const triesByItself = kind == 'offline' && onRetry != null

  function tryAgain() {
    if (onRetry == null) {
      return
    }

    send(async function askApp() {
      const foundProblem = await onRetry()

      if (foundProblem == null) {
        setFixedKind(kind)
        AccessibilityInfo.announceForAccessibility(words.fixedTitle)
      }

      return foundProblem
    })
  }

  // The timers keep running while the app draws this screen again.
  const latestTry = useRef(tryAgain)

  useEffect(function keepLatestTry() {
    latestTry.current = tryAgain
  })

  const secondsLeft = useNextTry({
    isOn: triesByItself && isFixed == false,
    isTrying: isSending,
    latestTry,
  })

  if (isFixed) {
    return (
      <ScreenFrame
        footer={
          onDone != null && <ScreenButton label={words.goOn} onPress={onDone} />
        }
        insets={insets}
        line={words.fixedLine}
        picture={<FixedSign />}
        placement="middle"
        style={style}
        title={words.fixedTitle}
      />
    )
  }

  let mainPress: (() => void) | undefined
  let secondPress = onGoBack

  if (onRetry != null) {
    mainPress = tryAgain
  }

  if (kind == 'update') {
    mainPress = onUpdate
  }

  if (kind == 'not-found') {
    mainPress = onGoBack
    secondPress = undefined
  }

  return (
    <ScreenFrame
      footer={
        <View style={styles.ways}>
          <View accessibilityLiveRegion="polite">
            {problem != null && (
              <Text style={styles.failed}>{problem.message}</Text>
            )}
          </View>

          {triesByItself && (
            <Text style={[styles.trying, isSending && styles.hidden]}>
              {words.tryingIn(secondsLeft)}
            </Text>
          )}

          {mainPress != null && (
            <ScreenButton
              isWaiting={isSending}
              label={words.main}
              onPress={mainPress}
            />
          )}

          {secondPress != null && (
            <ScreenButton
              label={words.goBack}
              variant="outline"
              onPress={secondPress}
            />
          )}

          {onReport != null && (
            <ScreenButton
              label={words.report}
              variant="quiet"
              onPress={onReport}
            />
          )}
        </View>
      }
      insets={insets}
      line={words.line}
      picture={picture ?? <ProblemDrawing kind={kind} />}
      placement="middle"
      style={style}
      title={words.title}
    >
      {backAt != null && kind == 'maintenance' && (
        <BackAt backAt={backAt} latestTry={latestTry} words={words} />
      )}

      {reference != null && (
        <Reference
          reference={reference}
          words={words}
          onCopy={onCopyReference}
        />
      )}
    </ScreenFrame>
  )
}

interface ProblemDrawingProps {
  kind: ProblemKind
}

function ProblemDrawing({ kind }: ProblemDrawingProps) {
  const design = useDesign()
  const drawing = drawings[kind]

  if (drawing == 'tool' || drawing == 'plug') {
    return (
      <Illustration entrance="none" subject="box">
        <Icon color={design.foreground} height={30} name={drawing} width={30} />
      </Illustration>
    )
  }

  return <Illustration entrance="none" subject={drawing} />
}

interface NextTry {
  isOn: boolean
  isTrying: boolean
  latestTry: RefObject<() => void>
}

const ONE_SECOND = 1000

function useNextTry({ isOn, isTrying, latestTry }: NextTry): number {
  const [failedTries, setFailedTries] = useState(0)

  const [secondsLeft, setSecondsLeft] = useState(function startWaiting() {
    return pickSecondsUntilNextTry(0)
  })

  useEffect(
    function waitOneSecond() {
      if (isOn == false || isTrying) {
        return undefined
      }

      const timer = setTimeout(function passOneSecond() {
        if (secondsLeft > 1) {
          setSecondsLeft(secondsLeft - 1)

          return
        }

        const nextFailedTries = failedTries + 1

        setFailedTries(nextFailedTries)
        setSecondsLeft(pickSecondsUntilNextTry(nextFailedTries))
        latestTry.current()
      }, ONE_SECOND)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [failedTries, isOn, isTrying, latestTry, secondsLeft],
  )

  return secondsLeft
}

interface BackAtProps {
  backAt: Date
  words: ProblemWords
  latestTry: RefObject<() => void>
}

function BackAt({ backAt, words, latestTry }: BackAtProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale()
  const isInBuiltPage = useIsInBuiltPage()
  const backAtMoment = backAt.getTime()

  const [minutesLeft, setMinutesLeft] = useState(function readMinutes() {
    return countMinutesLeft(backAt, new Date())
  })

  useEffect(
    function followTheClock() {
      if (minutesLeft == 0) {
        return undefined
      }

      const timer = setInterval(function lookAtTheClock() {
        const nextMinutesLeft = countMinutesLeft(
          new Date(backAtMoment),
          new Date(),
        )

        setMinutesLeft(nextMinutesLeft)

        if (nextMinutesLeft == 0) {
          latestTry.current()
        }
      }, ONE_SECOND)

      return function stopLooking() {
        clearInterval(timer)
      }
    },
    [backAtMoment, latestTry, minutesLeft],
  )

  // The two lines keep their room, so nothing jumps when the time comes in.
  if (isInBuiltPage) {
    return (
      <View style={styles.backAt}>
        <Text style={styles.backAtTime}>{EMPTY_LINE}</Text>
        <Text style={styles.minutesLeft}>{EMPTY_LINE}</Text>
      </View>
    )
  }

  const backAtTime = writeTime(backAt, locale)

  return (
    <View style={styles.backAt}>
      <Text style={styles.backAtTime}>{words.backAt(backAtTime)}</Text>
      {minutesLeft > 0 && (
        <Text style={styles.minutesLeft}>{words.minutesLeft(minutesLeft)}</Text>
      )}
    </View>
  )
}

// In the clock of the language: 14:30 or 2:30 PM. Another day gets its name.
function writeTime(moment: Date, locale: string | undefined) {
  if (isSameDay(moment, new Date())) {
    return moment.toLocaleTimeString(locale, {
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  return moment.toLocaleString(locale, {
    weekday: 'long',
    hour: 'numeric',
    minute: '2-digit',
  })
}

interface ReferenceProps {
  reference: string
  words: ProblemWords
  onCopy: ((reference: string) => void | Promise<void>) | undefined
}

function Reference({ reference, words, onCopy }: ReferenceProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const [isCopied, setIsCopied] = useState(false)

  let iconName: 'copy' | 'check' = 'copy'
  let shownReference = `${words.reference} ${reference}`

  if (isCopied) {
    iconName = 'check'
    shownReference = words.copied
  }

  async function copyReference() {
    const hasCopied = await copyText(reference, onCopy)

    setIsCopied(hasCopied)

    if (hasCopied) {
      AccessibilityInfo.announceForAccessibility(words.copied)
    }
  }

  return (
    <Pressable
      accessibilityHint={words.copyReference}
      accessibilityLabel={shownReference}
      accessibilityRole="button"
      style={styles.reference}
      onPress={copyReference}
    >
      <Text style={styles.referenceWords}>{shownReference}</Text>
      <Icon
        color={design.mutedForeground}
        height={18}
        name={iconName}
        width={18}
      />
    </Pressable>
  )
}

function FixedSign() {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <View style={styles.fixedSign}>
      <CheckIcon
        color={design.primaryForeground}
        height={28}
        strokeWidth={2}
        width={28}
      />
    </View>
  )
}

const EMPTY_LINE = '\u00a0'
const SIGN_SIDE = 56
const TOUCH_SIDE = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    ways: {
      gap: 8,
    },
    failed: {
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
    trying: {
      paddingBottom: 4,
      color: design.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
      textAlign: 'center',
    },
    hidden: {
      opacity: 0,
    },
    backAt: {
      alignItems: 'center',
      gap: 2,
      paddingVertical: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    backAtTime: {
      color: design.foreground,
      fontSize: 20,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 26,
    },
    minutesLeft: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    reference: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      gap: 8,
    },
    referenceWords: {
      color: design.mutedForeground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
    },
    fixedSign: {
      width: SIGN_SIDE,
      height: SIGN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SIGN_SIDE / 2,
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
