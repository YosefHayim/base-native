import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../../design/design-provider'
import type { Feeling } from '../../design/vibration'
import { Announcement } from '../../device/announcement'
import { NumberKeypad } from '../../fields/number-keypad/number-keypad'
import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import { useWords } from '../../hooks/use-words'
import { FingerprintIcon } from '../../icons/single/fingerprint-glyph'
import { KeyIcon } from '../../icons/single/key-glyph'
import { Avatar } from '../../people/avatar/avatar'
import type { DrawnPerson } from '../../people/people-description'
import { Text } from '../../words-and-labels/text/text'
import { ScreenButton } from '../screen-button'
import { ScreenFrame } from '../screen-frame'
import { NO_INSETS, type ScreenInsets } from '../screen-insets'
import { type UnlockMoment, UnlockRing } from './ring'
import { englishUnlockScreenWords, type UnlockWords } from './words'

export type UnlockKind = 'face' | 'fingerprint' | 'passkey' | 'pin'

export interface UnlockPerson {
  name: string
  // Without a picture, the person gets their own drawing.
  picture?: ReactNode
  // How that drawing looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
}

export type { UnlockWords } from './words'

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

export function UnlockScreen({
  person,
  kind,
  onUnlock,
  pinLength = 4,
  asksAtOnce = true,
  onUsePassword,
  onNotMe,
  insets = NO_INSETS,
  words: passedWords,
  style,
}: UnlockScreenProps) {
  const words = useWords('unlockScreen', englishUnlockScreenWords, passedWords)
  const styles = useStyles(createStyles)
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
              words={{
                deleteEverything: words.deletePin,
                delete: words.deleteDigit,
              }}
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
      keepsPlace={problem != null}
      picture={
        <UnlockRing
          filledCount={pin.length}
          moment={moment}
          partCount={partCount}
          wrongCount={wrongCount}
        >
          {person.picture}
          {person.picture == null && (
            <Avatar
              entrance="none"
              name={person.name}
              person={person.person}
              size="xl"
            />
          )}
        </UnlockRing>
      }
      placement="middle"
      style={style}
    >
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>
          {words.title(person.name)}
        </Text>

        <Text style={[styles.line, moment == 'wrong' && styles.problem]}>
          {line}
        </Text>
        <Announcement words={spokenWords} />

        {onNotMe != null && isOpen == false && (
          <Pressable
            accessibilityLabel={words.notMe(person.name)}
            accessibilityRole="button"
            style={styles.link}
            onPress={onNotMe}
          >
            <Text style={styles.linkWords}>{words.notMe(person.name)}</Text>
          </Pressable>
        )}

        {/* Keeps the room of the link, so the face doesn't move on opening. */}
        {onNotMe != null && isOpen && <View style={styles.link} />}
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
  const design = useDesign()
  const color = design.primaryForeground

  if (kind == 'fingerprint') {
    return <FingerprintIcon color={color} height={20} width={20} />
  }

  if (kind == 'passkey') {
    return <KeyIcon color={color} height={20} width={20} />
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    heading: {
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 12,
    },
    title: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
      textAlign: 'center',
    },
    line: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
      textAlign: 'center',
    },
    problem: {
      color: design.destructiveInk,
    },
    link: {
      minHeight: 44,
      justifyContent: 'center',
    },
    linkWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
