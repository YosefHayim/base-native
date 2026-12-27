import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Announcement } from './announcement'
import { Avatar } from './avatar'
import { Icon } from './icon'
import { NumberKeypad } from './number-keypad'
import { ScreenButton } from './screen-button'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import { Text } from './text'
import type { Theme } from './theme'
import {
  prepareLooks,
  useLooks,
  useTheme,
  useVibration,
} from './theme-provider'
import { type UnlockMoment, UnlockRing } from './unlock-screen-ring'
import { type ScreenAnswer, useScreenSend } from './use-screen-send'
import type { Feeling } from './vibration'

export type UnlockKind = 'face' | 'fingerprint' | 'passkey' | 'pin'

interface UnlockPerson {
  name: string
  // Without a picture, the person gets their own drawing.
  picture?: ReactNode
}

export interface UnlockWords {
  title: (name: string) => string
  // What to do, for each kind.
  face: string
  fingerprint: string
  passkey: string
  pin: string
  // What the button says. A PIN has a keypad instead.
  useFace: string
  useFingerprint: string
  usePasskey: string
  tryAgain: string
  usePassword: string
  notMe: (name: string) => string
  // Said to a screen reader after each digit.
  typed: (typedCount: number, pinLength: number) => string
  open: string
  keypad: string
  deleteDigit: string
  deletePin: string
  failed: string
}

interface UnlockScreenProps {
  person: UnlockPerson
  kind: UnlockKind
  // Ask the phone here. The pin is empty for the other kinds.
  onUnlock: (pin: string) => ScreenAnswer | Promise<ScreenAnswer>
  pinLength?: number
  // Asks for the face, finger or passkey by itself, without a press.
  asksAtOnce?: boolean
  onUsePassword?: (() => void) | undefined
  onNotMe?: (() => void) | undefined
  insets?: ScreenInsets
  words?: Partial<UnlockWords>
  style?: StyleProp<ViewStyle>
}

const englishWords: UnlockWords = {
  title: function writeTitle(name) {
    return `Welcome back, ${name}`
  },
  face: 'Look at your phone to unlock',
  fingerprint: 'Touch the sensor to unlock',
  passkey: 'Unlock with your passkey',
  pin: 'Enter your PIN',
  useFace: 'Use Face ID',
  useFingerprint: 'Use my fingerprint',
  usePasskey: 'Use my passkey',
  tryAgain: 'Try again',
  usePassword: 'Use my password',
  notMe: function writeNotMe(name) {
    return `Not ${name}?`
  },
  typed: function writeTyped(typedCount, pinLength) {
    return `${typedCount} of ${pinLength}`
  },
  open: 'Unlocked',
  keypad: 'PIN',
  deleteDigit: 'Delete',
  deletePin: 'Delete everything',
  failed: 'That didn’t go through. Check your connection and try again.',
}

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

export function UnlockScreen({
  person,
  kind,
  onUnlock,
  pinLength = 4,
  asksAtOnce = true,
  onUsePassword,
  onNotMe,
  insets = NO_INSETS,
  words: ownWords,
  style,
}: UnlockScreenProps) {
  const words = { ...englishWords, ...ownWords }
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()

  const [pin, setPin] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [wrongCount, setWrongCount] = useState(0)
  const hasAskedAtOnce = useRef(false)

  const { isSending, problem, clearProblem, send } = useScreenSend(words.failed)

  const isPin = kind == 'pin'

  let moment: UnlockMoment = 'resting'
  let line = words[kind]
  let spokenWords = ''

  if (pin != '') {
    spokenWords = words.typed(pin.length, pinLength)
  }

  if (isOpen) {
    moment = 'open'
    line = words.open
    spokenWords = line
  } else if (isSending) {
    moment = 'checking'
  } else if (problem != null) {
    moment = 'wrong'
    line = problem.message
    spokenWords = line
  }

  let partCount = 1

  if (isPin) {
    partCount = pinLength
  }

  useEffect(function askAtOnce() {
    if (isPin || asksAtOnce == false || hasAskedAtOnce.current) {
      return
    }

    hasAskedAtOnce.current = true
    askPhone()
  })

  // After a face or a finger the phone already vibrates by itself.
  function letFeel(feeling: Feeling) {
    if (isPin) {
      vibrate(feeling)
    }
  }

  function unlock(typedPin: string) {
    send(async function askApp() {
      const foundProblem = await onUnlock(typedPin)

      if (foundProblem == null) {
        letFeel('success')
        setIsOpen(true)
        return undefined
      }

      letFeel('warning')
      setPin('')
      setWrongCount(function addOne(countBefore) {
        return countBefore + 1
      })

      return foundProblem
    })
  }

  function askPhone() {
    unlock('')
  }

  function typePin(nextPin: string) {
    setPin(nextPin)
    clearProblem()
  }

  return (
    <ScreenFrame
      footer={
        <>
          {isPin && (
            <NumberKeypad
              clearLabel={words.deletePin}
              deleteLabel={words.deleteDigit}
              disabled={isSending || isOpen}
              entrance="none"
              kind="code"
              label={words.keypad}
              maxLength={pinLength}
              value={pin}
              onComplete={unlock}
              onValueChange={typePin}
            />
          )}

          {isPin && onUsePassword != null && (
            <ScreenButton
              disabled={isOpen}
              label={words.usePassword}
              variant="quiet"
              onPress={onUsePassword}
            />
          )}

          {isPin == false && (
            <PhoneWays
              isOpen={isOpen}
              isSending={isSending}
              kind={kind}
              wasWrong={problem != null}
              words={words}
              onAskPhone={askPhone}
              onUsePassword={onUsePassword}
            />
          )}
        </>
      }
      insets={insets}
      picture={
        <UnlockRing
          filledCount={pin.length}
          moment={moment}
          partCount={partCount}
          wrongCount={wrongCount}
        >
          {person.picture}
          {person.picture == null && (
            <Avatar entrance="none" name={person.name} size="xl" />
          )}
        </UnlockRing>
      }
      style={style}
    >
      <View style={looks.heading}>
        <Text accessibilityRole="header" style={looks.title}>
          {words.title(person.name)}
        </Text>

        <Text style={[looks.line, moment == 'wrong' && looks.problem]}>
          {line}
        </Text>
        <Announcement words={spokenWords} />

        {onNotMe != null && isOpen == false && (
          <Pressable
            accessibilityLabel={words.notMe(person.name)}
            accessibilityRole="button"
            style={looks.link}
            onPress={onNotMe}
          >
            <Text style={looks.linkWords}>{words.notMe(person.name)}</Text>
          </Pressable>
        )}
      </View>
    </ScreenFrame>
  )
}

interface PhoneWaysProps {
  kind: 'face' | 'fingerprint' | 'passkey'
  wasWrong: boolean
  isSending: boolean
  isOpen: boolean
  words: UnlockWords
  onAskPhone: () => void
  onUsePassword: (() => void) | undefined
}

// After a miss the password moves up, because it is the way that surely works.
function PhoneWays({
  kind,
  wasWrong,
  isSending,
  isOpen,
  words,
  onAskPhone,
  onUsePassword,
}: PhoneWaysProps) {
  const labels = {
    face: words.useFace,
    fingerprint: words.useFingerprint,
    passkey: words.usePasskey,
  }

  if (wasWrong && onUsePassword != null) {
    return (
      <>
        <ScreenButton label={words.usePassword} onPress={onUsePassword} />
        <ScreenButton
          label={words.tryAgain}
          variant="outline"
          onPress={onAskPhone}
        />
      </>
    )
  }

  let phoneLabel = labels[kind]

  if (wasWrong) {
    phoneLabel = words.tryAgain
  }

  // The ring already shows the waiting, so the button only rests.
  return (
    <>
      <ScreenButton
        disabled={isOpen || isSending}
        label={phoneLabel}
        sign={<KindSign kind={kind} />}
        onPress={onAskPhone}
      />
      {onUsePassword != null && (
        <ScreenButton
          disabled={isOpen}
          label={words.usePassword}
          variant="quiet"
          onPress={onUsePassword}
        />
      )}
    </>
  )
}

interface KindSignProps {
  kind: 'face' | 'fingerprint' | 'passkey'
}

function KindSign({ kind }: KindSignProps) {
  const theme = useTheme()
  const color = theme.primaryForeground

  if (kind == 'fingerprint') {
    return <Icon color={color} height={20} name="fingerprint" width={20} />
  }

  if (kind == 'passkey') {
    return <Icon color={color} height={20} name="key" width={20} />
  }

  return (
    <Svg fill="none" height={20} viewBox="0 0 24 24" width={20}>
      <Path
        d="M3 8V6a3 3 0 0 1 3-3h2M16 3h2a3 3 0 0 1 3 3v2M21 16v2a3 3 0 0 1-3 3h-2M8 21H6a3 3 0 0 1-3-3v-2"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.7}
      />
      <Path
        d="M8.5 8.5v2M15.5 8.5v2M12.2 8.5v4.2h-1M8.8 15.6c1.8 1.5 4.6 1.5 6.4 0"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.7}
      />
    </Svg>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    heading: {
      gap: 8,
    },
    title: {
      color: theme.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    line: {
      color: theme.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    problem: {
      color: theme.destructive,
    },
    link: {
      minHeight: 44,
      alignSelf: 'flex-start',
      justifyContent: 'center',
    },
    linkWords: {
      color: theme.foreground,
      fontSize: 15,
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)
