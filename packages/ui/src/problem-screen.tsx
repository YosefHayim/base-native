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
import { copyText } from './copy-text'
import { Icon } from './icon'
import { Illustration, type IllustrationSubject } from './illustration'
import { useLocale } from './locale'
import {
  countMinutesLeft,
  isSameDay,
  pickSecondsUntilNextTry,
} from './problem-screen-waits'
import { ScreenButton } from './screen-button'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useIsInBuiltPage } from './use-is-in-built-page'
import { type ScreenAnswer, useScreenSend } from './use-screen-send'

export type ProblemKind =
  'offline' | 'update' | 'maintenance' | 'not-found' | 'broken'

export interface ProblemWords {
  title: string
  line: string
  // The main button.
  main: string
  goBack: string
  report: string
  // Stands over the button while the screen waits to try again by itself.
  tryingIn: (secondsLeft: number) => string
  // Gets the time as the phone writes it, such as 14:30.
  backAt: (time: string) => string
  minutesLeft: (minutes: number) => string
  fixedTitle: string
  fixedLine: string
  done: string
  reference: string
  copyReference: string
  copied: string
  failed: string
}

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

const sharedWords = {
  goBack: 'Go back',
  report: 'Tell us what happened',
  tryingIn: function writeTryingIn(secondsLeft: number) {
    if (secondsLeft == 1) {
      return 'Trying again in 1 second'
    }

    return `Trying again in ${secondsLeft} seconds`
  },
  backAt: function writeBackAt(time: string) {
    return `Back at ${time}`
  },
  minutesLeft: function writeMinutesLeft(minutes: number) {
    if (minutes == 1) {
      return 'about a minute from now'
    }

    return `about ${minutes} minutes from now`
  },
  fixedTitle: "It's working again",
  fixedLine: 'You can go on where you were.',
  done: 'Continue',
  reference: 'Reference',
  copyReference: 'Copy the reference',
  copied: 'Copied',
}

const englishWords: Record<ProblemKind, ProblemWords> = {
  offline: {
    ...sharedWords,
    title: "You're offline",
    line: 'Check your Wi-Fi or mobile data. Nothing you did here is lost.',
    main: 'Try again',
    fixedTitle: "You're back online",
    failed: 'Still no connection',
  },
  update: {
    ...sharedWords,
    title: 'Time for an update',
    line: 'This version is too old to work with the newest one. The update takes a minute.',
    main: 'Update the app',
    goBack: 'Not now',
    failed: 'The store did not open',
  },
  maintenance: {
    ...sharedWords,
    title: "We're working on the app",
    line: 'Everything you saved is safe.',
    main: 'Check again',
    fixedTitle: "We're back",
    failed: 'Not ready yet',
  },
  'not-found': {
    ...sharedWords,
    title: "This isn't here anymore",
    line: 'It was moved or deleted, or the link has a mistake in it.',
    main: 'Go back',
    failed: 'Still not there',
  },
  broken: {
    ...sharedWords,
    title: 'Something broke',
    line: "It's on our side, not yours. Trying again often helps.",
    main: 'Try again',
    failed: 'Still not working',
  },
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
  words: ownWords,
  picture,
  insets,
  style,
}: ProblemScreenProps) {
  const words = { ...englishWords[kind], ...ownWords }
  const looks = useLooks(describeLooks)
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
          onDone != null && <ScreenButton label={words.done} onPress={onDone} />
        }
        insets={insets}
        line={words.fixedLine}
        picture={<FixedSign />}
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
        <View style={looks.ways}>
          <View accessibilityLiveRegion="polite">
            {problem != null && (
              <Text style={looks.failed}>{problem.message}</Text>
            )}
          </View>

          {triesByItself && (
            <Text style={[looks.trying, isSending && looks.hidden]}>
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
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const drawing = drawings[kind]

  if (drawing == 'tool' || drawing == 'plug') {
    return (
      <Illustration entrance="none" style={looks.plate} subject="box">
        <Icon color={theme.foreground} height={30} name={drawing} width={30} />
      </Illustration>
    )
  }

  return (
    <Illustration entrance="none" style={looks.drawing} subject={drawing} />
  )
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
  const looks = useLooks(describeLooks)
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
      <View style={looks.backAt}>
        <Text style={looks.backAtTime}>{EMPTY_LINE}</Text>
        <Text style={looks.minutesLeft}>{EMPTY_LINE}</Text>
      </View>
    )
  }

  const backAtTime = writeTime(backAt, locale)

  return (
    <View style={looks.backAt}>
      <Text style={looks.backAtTime}>{words.backAt(backAtTime)}</Text>
      {minutesLeft > 0 && (
        <Text style={looks.minutesLeft}>{words.minutesLeft(minutesLeft)}</Text>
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
  const theme = useTheme()
  const looks = useLooks(describeLooks)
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
      style={looks.reference}
      onPress={copyReference}
    >
      <Text style={looks.referenceWords}>{shownReference}</Text>
      <Icon
        color={theme.mutedForeground}
        height={18}
        name={iconName}
        width={18}
      />
    </Pressable>
  )
}

function FixedSign() {
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.fixedSign}>
      <Icon
        color={theme.primaryForeground}
        height={28}
        name="check"
        strokeWidth={2}
        width={28}
      />
    </View>
  )
}

const EMPTY_LINE = '\u00a0'
const SIGN_SIDE = 56
const TOUCH_SIDE = 44

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    // A drawing has empty room around it. Without that room it starts where the
    // title starts.
    drawing: {
      alignSelf: 'flex-start',
      marginStart: -32,
    },
    plate: {
      alignSelf: 'flex-start',
      marginStart: -47,
    },
    ways: {
      gap: 8,
    },
    failed: {
      color: theme.destructive,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
    trying: {
      paddingBottom: 4,
      color: theme.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
      textAlign: 'center',
    },
    hidden: {
      opacity: 0,
    },
    backAt: {
      gap: 2,
      paddingVertical: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: theme.border,
    },
    backAtTime: {
      color: theme.foreground,
      fontSize: 20,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 26,
    },
    minutesLeft: {
      color: theme.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    reference: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 8,
    },
    referenceWords: {
      color: theme.mutedForeground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
    },
    fixedSign: {
      width: SIGN_SIDE,
      height: SIGN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SIGN_SIDE / 2,
      backgroundColor: theme.primary,
    },
  })

  return looks
}

prepareLooks(describeLooks)
